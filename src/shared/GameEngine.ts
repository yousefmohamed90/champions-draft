import {
  ALL_DEPTHS,
  ALL_FORMATIONS,
  ALL_TACTICS,
  CHEMISTRY_THRESHOLDS,
  DEPTH_META,
  FORMATION_SLOTS,
  HALFTIME_DURATION_SECONDS,
  LINEUP_DURATION_SECONDS,
  ROLE_LABEL,
  TACTIC_META,
  getRoleFitPenalty,
  type ActionResult,
  type ChemistryThresholdEntry,
  type DefensiveDepth,
  type DraftChallenge,
  type DraftedPick,
  type ExactRole,
  type FootballPlayer,
  type FormationId,
  type FormationSlot,
  type GameMode,
  type MatchSimulation,
  type MatchState,
  type PenaltyKick,
  type PlayerId,
  type PlayerState,
  type SanitizedMatchState,
  type SanitizedPlayerState,
  type SimEvent,
  type SimPlayerRating,
  type TacticId,
  type TeamStats,
} from './types.ts';
import {
  fisherYatesShuffle,
  matchesPlayerQuery,
} from './normalizer.ts';
import {
  BUILT_IN_CHALLENGES,
  BUILT_IN_PLAYERS,
  filterPlayersForChallenge,
} from './playersData.ts';
import { BUILT_IN_MANAGERS } from './managersData.ts';

function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36).slice(-4)}`;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function otherPlayer(id: PlayerId): PlayerId {
  return id === 'p1' ? 'p2' : 'p1';
}

function thresholdPoints(count: number, thresholds: [number, number, number]): 0 | 1 | 2 | 3 {
  if (count >= thresholds[2]) return 3;
  if (count >= thresholds[1]) return 2;
  if (count >= thresholds[0]) return 1;
  return 0;
}

function nextThreshold(count: number, thresholds: [number, number, number]): number | null {
  for (const t of thresholds) {
    if (count < t) return t;
  }
  return null;
}

function createEmptyStats(squadSize: 5 | 7 | 11): TeamStats {
  return {
    atk: 0,
    mid: 0,
    def: 0,
    gk: 0,
    ovr: 0,
    baseSumRatings: 0,
    sumRatings: 0,
    chemistryScore: 0,
    maxChemistry: squadSize * 3,
    chemistry: 0,
    chemistryBoostTotal: 0,
    positionPenaltyTotal: 0,
    tacticFit: 0,
    totalPower: 0,
    topGroups: [],
    perSlotChem: {},
  };
}

function createInitialPlayer(id: PlayerId, name: string, isAI: boolean, squadSize: 5 | 7 | 11): PlayerState {
  return {
    id,
    name: name.trim() || (id === 'p1' ? 'المدرب الأول' : isAI ? 'روبوت التكتيك' : 'المدرب الثاني'),
    isAI,
    connected: true,
    secretSetup: {
      formation: '4-3-3',
      tactic: 'BALANCED',
      depth: 'BALANCED',
      confirmed: true,
    },
    managerId: null,
    managerOptions: [],
    managerConfirmed: false,
    picks: [],
    lineupConfirmed: false,
    halftimeConfirmed: false,
    stats: createEmptyStats(squadSize),
  };
}

function createRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export interface EngineInitOptions {
  mode: GameMode;
  p1Name: string;
  p2Name?: string;
  challengeId: string;
  turnSeconds?: number;
  lineupSeconds?: number;
  halftimeSeconds?: number;
  roomCode?: string | null;
  customPlayers?: FootballPlayer[];
  customChallenges?: DraftChallenge[];
  rng?: () => number;
}

export class GameEngine {
  private state: MatchState;
  private pool: FootballPlayer[];
  private allChallenges: DraftChallenge[];
  private rng: () => number;

  constructor(options: EngineInitOptions) {
    this.rng = options.rng ?? Math.random;
    this.allChallenges = [...BUILT_IN_CHALLENGES, ...(options.customChallenges ?? [])];
    const challenge =
      options.challengeId === 'random'
        ? this.allChallenges[Math.floor(this.rng() * this.allChallenges.length)]
        : this.allChallenges.find((c) => c.id === options.challengeId) ?? BUILT_IN_CHALLENGES[0];

    const mergedPool = this.dedupePlayers([...BUILT_IN_PLAYERS, ...(options.customPlayers ?? [])]);
    this.pool = filterPlayersForChallenge(mergedPool, challenge);

    const turnSeconds = clamp(Math.round(options.turnSeconds ?? 30), 15, 90);
    const lineupSeconds = clamp(Math.round(options.lineupSeconds ?? LINEUP_DURATION_SECONDS), 15, 120);
    const halftimeSeconds = clamp(Math.round(options.halftimeSeconds ?? HALFTIME_DURATION_SECONDS), 10, 60);
    const p2Name =
      options.mode === 'SOLO_AI'
        ? 'روبوت التكتيك'
        : options.p2Name?.trim() || (options.mode === 'ONLINE' ? 'في انتظار الخصم...' : 'المدرب الثاني');

    this.state = {
      matchId: uid('m'),
      roomCode: options.roomCode ?? null,
      mode: options.mode,
      phase: options.mode === 'ONLINE' ? 'WAITING_FOR_OPPONENT' : 'PRE_ROUND_BRIEF',
      challenge,
      turnSeconds,
      lineupSeconds,
      halftimeSeconds,
      timeRemaining: turnSeconds,
      currentTurn: 'p1',
      managerTurn: 'p1',
      lineupTurn: 'p1',
      passTargetPlayer: null,
      passReason: null,
      currentChoice: null,
      draftedPlayerIds: [],
      players: {
        p1: createInitialPlayer('p1', options.p1Name, false, challenge.squadSize),
        p2: createInitialPlayer('p2', p2Name, options.mode === 'SOLO_AI', challenge.squadSize),
      },
      gameEvents: [],
      scoreEvents: [],
      simulation: null,
      roundNumber: 1,
      totalPicksPerPlayer: challenge.squadSize,
      createdAt: Date.now(),
    };

    if (options.mode === 'SOLO_AI') {
      this.prepareAISecretSetup();
    }

    this.logEvent(
      'PHASE',
      'SYSTEM',
      options.mode === 'ONLINE'
        ? `تم إنشاء غرفة الدرافت (${this.state.roomCode ?? ''}) — تحدي: ${challenge.title}`
        : `بدأ تحدي "${challenge.title}" — ${challenge.squadSize} لاعبين لكل فريق`
    );
  }

  private dedupePlayers(players: FootballPlayer[]): FootballPlayer[] {
    const seen = new Set<string>();
    const result: FootballPlayer[] = [];
    for (const p of players) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        result.push(p);
      }
    }
    return result;
  }

  public getState(): MatchState {
    return this.state;
  }

  public getPool(): FootballPlayer[] {
    return this.pool;
  }

  public setPlayerConnected(playerId: PlayerId, connected: boolean): void {
    this.state.players[playerId].connected = connected;
  }

  public joinOnlineOpponent(p2Name: string): ActionResult {
    if (this.state.mode !== 'ONLINE') {
      return { ok: false, error: 'هذه المباراة ليست غرفة أونلاين.' };
    }
    if (this.state.phase !== 'WAITING_FOR_OPPONENT') {
      return { ok: false, error: 'الغرفة ممتلئة بالفعل.' };
    }
    this.state.players.p2.name = p2Name.trim() || 'المدرب الثاني';
    this.state.players.p2.connected = true;
    this.state.phase = 'PRE_ROUND_BRIEF';
    this.logEvent('PHASE', 'p2', `انضم ${this.state.players.p2.name} إلى الغرفة. استعدوا لبدء الدرافت!`);
    return { ok: true };
  }

  public startFromBrief(): ActionResult {
    if (this.state.phase !== 'PRE_ROUND_BRIEF') {
      return { ok: false, error: 'لا يمكن بدء الدرافت من المرحلة الحالية.' };
    }
    this.beginDraftingPhase();
    return { ok: true, notice: 'انطلقت جولة الدرافت!' };
  }

  private prepareAISecretSetup(): void {
    this.state.players.p2.secretSetup = {
      formation: ALL_FORMATIONS[Math.floor(this.rng() * ALL_FORMATIONS.length)],
      tactic: ALL_TACTICS[Math.floor(this.rng() * ALL_TACTICS.length)],
      depth: ALL_DEPTHS[Math.floor(this.rng() * ALL_DEPTHS.length)],
      confirmed: true,
    };
  }

  public confirmPassDevice(): ActionResult {
    if (this.state.phase !== 'PASS_DEVICE' || !this.state.passTargetPlayer) {
      return { ok: false, error: 'لا توجد شاشة تمرير جهاز نشطة.' };
    }
    const target = this.state.passTargetPlayer;
    this.state.passTargetPlayer = null;
    this.state.passReason = null;

    if (this.state.simulation && this.state.simulation.halfCompleted === 1) {
      this.state.phase = 'HALFTIME_ADJUST';
      this.state.lineupTurn = target;
      this.state.timeRemaining = this.state.halftimeSeconds;
      return { ok: true };
    }

    const bothDrafted =
      this.state.players.p1.picks.length >= this.state.totalPicksPerPlayer &&
      this.state.players.p2.picks.length >= this.state.totalPicksPerPlayer;

    if (bothDrafted) {
      const bothManagersDone =
        this.state.players.p1.managerConfirmed && this.state.players.p2.managerConfirmed;
      if (!bothManagersDone) {
        this.state.phase = 'MANAGER_DRAFT';
        this.state.managerTurn = target;
        this.state.timeRemaining = this.state.turnSeconds;
        return { ok: true };
      }
      this.state.phase = 'LINEUP_SETUP';
      this.state.lineupTurn = target;
      this.state.timeRemaining = this.state.lineupSeconds;
      return { ok: true };
    }

    this.state.phase = 'PLAYING';
    this.state.timeRemaining = this.state.turnSeconds;
    return { ok: true };
  }

  private beginDraftingPhase(): void {
    this.state.phase = 'PLAYING';
    this.state.currentTurn = 'p1';
    this.state.roundNumber = 1;
    this.state.timeRemaining = this.state.turnSeconds;
    this.recalculateAllStats();
    this.prepareTurnOptions();
    this.logEvent('PHASE', 'SYSTEM', 'انطلقت جولة الدرافت! كل مركز يعرض لاعبي نفس المركز بدقة وبدون تكرار.');
  }

  public getFormationSlots(playerId: PlayerId): FormationSlot[] {
    const formation = this.state.players[playerId].secretSetup?.formation ?? '4-3-3';
    return FORMATION_SLOTS[formation][this.state.challenge.squadSize];
  }

  public getNextOpenSlot(playerId: PlayerId): FormationSlot | null {
    const slots = this.getFormationSlots(playerId);
    const filled = new Set(this.state.players[playerId].picks.map((p) => p.slotId));
    return slots.find((s) => !filled.has(s.slotId)) ?? null;
  }

  private prepareTurnOptions(): void {
    const actor = this.state.currentTurn;
    const slot = this.getNextOpenSlot(actor);
    if (!slot) {
      this.state.currentChoice = null;
      return;
    }

    const drafted = new Set(this.state.draftedPlayerIds);
    let candidates = this.pool.filter(
      (p) => p.roleLabel === slot.role && !drafted.has(p.id)
    );

    if (candidates.length < 4) {
      const extra = BUILT_IN_PLAYERS.filter(
        (p) =>
          p.roleLabel === slot.role &&
          !drafted.has(p.id) &&
          !candidates.some((c) => c.id === p.id)
      );
      candidates = [...candidates, ...extra];
    }

    const picked = fisherYatesShuffle(candidates, this.rng).slice(0, 4);

    this.state.currentChoice = {
      targetSlot: slot,
      options: picked,
    };
  }

  public pickPlayerByName(actor: PlayerId, rawQuery: string): ActionResult {
    if (this.state.phase !== 'PLAYING') {
      return { ok: false, error: 'ليست مرحلة اختيار اللاعبين.' };
    }
    if (this.state.currentTurn !== actor) {
      return { ok: false, error: 'ليس دورك الآن.' };
    }
    if (!this.state.currentChoice) {
      return { ok: false, error: 'لا توجد خيارات متاحة الآن.' };
    }
    const query = rawQuery.trim();
    if (!query) {
      return { ok: false, error: 'اكتب اسم لاعب من البطاقات المتاحة أولاً.' };
    }

    const match = this.state.currentChoice.options.find((p) => matchesPlayerQuery(p, query));
    if (!match) {
      return { ok: false, error: 'لم يتم العثور على لاعب بهذا الاسم ضمن خيارات هذا الدور.' };
    }
    return this.pickPlayer(actor, match.id);
  }

  public pickPlayer(actor: PlayerId, playerId: string): ActionResult {
    if (this.state.phase !== 'PLAYING') {
      return { ok: false, error: 'لا يمكن الاختيار خارج مرحلة الدرافت.' };
    }
    if (this.state.currentTurn !== actor) {
      return { ok: false, error: 'ليس دورك الآن.' };
    }
    const choice = this.state.currentChoice;
    if (!choice) {
      return { ok: false, error: 'لا يوجد مركز متاح للاختيار.' };
    }
    const selected = choice.options.find((p) => p.id === playerId);
    if (!selected) {
      return { ok: false, error: 'هذا اللاعب غير متاح ضمن خيارات الدور الحالي.' };
    }
    if (this.state.draftedPlayerIds.includes(selected.id)) {
      return { ok: false, error: 'هذا اللاعب تم اختياره بالفعل ولا يمكن تكراره.' };
    }

    const player = this.state.players[actor];
    const prevChemScore = player.stats.chemistryScore;
    const positionPenalty = getRoleFitPenalty(selected.roleLabel, choice.targetSlot.role);

    const pick: DraftedPick = {
      slotId: choice.targetSlot.slotId,
      position: choice.targetSlot.position,
      slotRole: choice.targetSlot.role,
      player: selected,
      positionPenalty,
      chemistryPoints: 0,
      draftOrder: player.picks.length + 1,
    };

    player.picks.push(pick);
    this.state.draftedPlayerIds.push(selected.id);

    this.recalculateAllStats();

    const chemGain = Math.max(0, player.stats.chemistryScore - prevChemScore);
    const effectiveOvr = Math.max(1, selected.ovr - positionPenalty + pick.chemistryPoints);
    const chemText = chemGain > 0 ? ` · تناغم +${chemGain}` : '';
    const roleLabelAr = ROLE_LABEL[choice.targetSlot.role];
    this.logScoreEvent(
      actor,
      effectiveOvr,
      `ضم ${selected.nameAr} (${roleLabelAr})${chemText}`
    );
    this.logEvent(
      'PICK',
      actor,
      `ضم ${player.name} اللاعب ${selected.nameAr} (${selected.ovr}) في مركز ${roleLabelAr}${chemText}.`
    );

    const notice = `تم ضم ${selected.nameAr} (${selected.ovr})${chemText}`;
    this.advanceTurn();
    return { ok: true, notice };
  }

  public passTurn(actor: PlayerId): ActionResult {
    if (this.state.phase !== 'PLAYING') {
      return { ok: false, error: 'لا يمكن التمرير خارج مرحلة اللعب.' };
    }
    if (this.state.currentTurn !== actor) {
      return { ok: false, error: 'ليس دورك الآن.' };
    }
    const choice = this.state.currentChoice;
    if (!choice) {
      return { ok: false, error: 'لا توجد خيارات متاحة.' };
    }
    const fallback = [...choice.options].sort((a, b) => a.ovr - b.ovr)[0];
    this.logEvent(
      'TIMEOUT',
      actor,
      `تجاوز ${this.state.players[actor].name} الاختيار فتم تعيين ${fallback.nameAr} تلقائياً.`
    );
    return this.pickPlayer(actor, fallback.id);
  }

  private generateManagerOptions(actor: PlayerId): string[] {
    const player = this.state.players[actor];
    const leagueCounts = new Map<string, number>();
    const nationCounts = new Map<string, number>();
    for (const pk of player.picks) {
      leagueCounts.set(pk.player.league, (leagueCounts.get(pk.player.league) ?? 0) + 1);
      nationCounts.set(pk.player.nation, (nationCounts.get(pk.player.nation) ?? 0) + 1);
    }

    // Score managers lightly by relevance so the 4-manager draw feels rewarding like EA FC Draft
    const ranked = fisherYatesShuffle(BUILT_IN_MANAGERS, this.rng)
      .map((m) => ({
        mgr: m,
        score:
          (leagueCounts.get(m.league) ?? 0) * 1.4 +
          (nationCounts.get(m.nation) ?? 0) * 1.2 +
          this.rng() * 3.5,
      }))
      .sort((a, b) => b.score - a.score);

    const picked: string[] = [];
    // Pick up to 2 relevant managers and fill remaining up to 4 randomly for variety
    for (const entry of ranked.slice(0, 2)) {
      if (!picked.includes(entry.mgr.id)) picked.push(entry.mgr.id);
    }
    for (const m of fisherYatesShuffle(BUILT_IN_MANAGERS, this.rng)) {
      if (picked.length >= 4) break;
      if (!picked.includes(m.id)) picked.push(m.id);
    }
    return fisherYatesShuffle(picked, this.rng);
  }

  private chooseBestManagerFor(actor: PlayerId): string {
    const player = this.state.players[actor];
    const candidates =
      player.managerOptions.length > 0
        ? BUILT_IN_MANAGERS.filter((m) => player.managerOptions.includes(m.id))
        : BUILT_IN_MANAGERS;
    const orig = player.managerId;
    let bestId = candidates[0]?.id ?? BUILT_IN_MANAGERS[0].id;
    let bestChem = -1;
    let bestFit = -1;

    for (const mgr of candidates) {
      player.managerId = mgr.id;
      const stats = this.computeTeamStats(player);
      const tacticBonus = mgr.preferredTactic === player.secretSetup?.tactic ? 1 : 0;
      if (stats.chemistryScore > bestChem || (stats.chemistryScore === bestChem && tacticBonus > bestFit)) {
        bestChem = stats.chemistryScore;
        bestFit = tacticBonus;
        bestId = mgr.id;
      }
    }
    player.managerId = orig;
    return bestId;
  }

  private beginManagerDraftPhase(): void {
    this.state.players.p1.managerOptions = this.generateManagerOptions('p1');
    this.state.players.p2.managerOptions = this.generateManagerOptions('p2');
    this.state.players.p1.managerConfirmed = false;
    this.state.players.p2.managerConfirmed = false;

    if (this.state.mode === 'SOLO_AI') {
      this.state.players.p2.managerId = this.chooseBestManagerFor('p2');
      this.state.players.p2.managerConfirmed = true;
    }

    this.recalculateAllStats();
    this.state.currentChoice = null;
    this.state.phase = 'MANAGER_DRAFT';
    this.state.managerTurn = 'p1';
    this.state.timeRemaining = this.state.turnSeconds;
    this.logEvent('PHASE', 'SYSTEM', 'اكتمل اختيار اللاعبين! حان الآن دور اختيار المدرب من بين 4 خيارات.');
  }

  private beginLineupSetupPhase(): void {
    this.recalculateAllStats();
    this.state.currentChoice = null;
    this.state.phase = 'LINEUP_SETUP';
    this.state.lineupTurn = 'p1';
    this.state.timeRemaining = this.state.lineupSeconds;
    this.state.players.p1.lineupConfirmed = false;
    this.state.players.p2.lineupConfirmed = this.state.mode === 'SOLO_AI';

    this.logEvent(
      'PHASE',
      'SYSTEM',
      `أمام المدربين ${this.state.lineupSeconds} ثانية لضبط التشكيلة والتكتيك قبل المباراة.`
    );
  }

  public pickManager(actor: PlayerId, managerId: string): ActionResult {
    if (this.state.phase !== 'MANAGER_DRAFT') {
      return { ok: false, error: 'اختيار المدرب متاح بعد اكتمال اختيار اللاعبين مباشرة.' };
    }
    if (this.state.mode === 'LOCAL' && actor !== this.state.managerTurn) {
      return { ok: false, error: 'ليس دورك لاختيار المدرب.' };
    }
    const player = this.state.players[actor];
    if (player.managerConfirmed) {
      return { ok: false, error: 'تم اختيار مدربك بالفعل.' };
    }
    if (player.managerOptions.length > 0 && !player.managerOptions.includes(managerId)) {
      return { ok: false, error: 'هذا المدرب ليس ضمن الخيارات الأربعة المتاحة.' };
    }
    const mgr = BUILT_IN_MANAGERS.find((m) => m.id === managerId);
    if (!mgr) {
      return { ok: false, error: 'المدرب غير موجود.' };
    }

    player.managerId = managerId;
    player.managerConfirmed = true;
    this.recalculateAllStats();
    this.logEvent('LINEUP', actor, `اختار ${player.name} المدرب ${mgr.nameAr}.`);

    const notice = `تم تعيين ${mgr.nameAr} · التناغم ${player.stats.chemistryScore}/${player.stats.maxChemistry}`;

    if (this.state.mode === 'LOCAL') {
      if (actor === 'p1') {
        this.state.managerTurn = 'p2';
        this.state.phase = 'PASS_DEVICE';
        this.state.passTargetPlayer = 'p2';
        this.state.passReason = 'مرر الجهاز للمدرب الثاني لاختيار مدربه.';
        return { ok: true, notice };
      }
      this.beginLineupSetupPhase();
      return { ok: true, notice };
    }

    if (this.state.mode === 'SOLO_AI') {
      this.beginLineupSetupPhase();
      return { ok: true, notice };
    }

    if (this.state.players.p1.managerConfirmed && this.state.players.p2.managerConfirmed) {
      this.beginLineupSetupPhase();
      return { ok: true, notice };
    }

    return { ok: true, notice: `${notice} — في انتظار اختيار الخصم...` };
  }

  private isAdjustmentPhase(): boolean {
    return this.state.phase === 'LINEUP_SETUP' || this.state.phase === 'HALFTIME_ADJUST';
  }

  private isActorConfirmedInAdjust(actor: PlayerId): boolean {
    return this.state.phase === 'HALFTIME_ADJUST'
      ? this.state.players[actor].halftimeConfirmed
      : this.state.players[actor].lineupConfirmed;
  }

  public setManager(actor: PlayerId, managerId: string | null): ActionResult {
    if (this.state.phase !== 'MANAGER_DRAFT') {
      return { ok: false, error: 'اختيار المدرب متاح في جولة المدرب فقط.' };
    }
    if (!managerId) {
      return { ok: false, error: 'اختر أحد المدربين الأربعة المتاحين.' };
    }
    return this.pickManager(actor, managerId);
  }

  public swapLineupSlots(actor: PlayerId, slotA: string, slotB: string): ActionResult {
    if (!this.isAdjustmentPhase()) {
      return { ok: false, error: 'تعديل التشكيلة متاح فقط في فترة ما قبل المباراة أو الاستراحة.' };
    }
    if (this.state.mode === 'LOCAL' && actor !== this.state.lineupTurn) {
      return { ok: false, error: 'ليس دورك لتعديل التشكيلة.' };
    }
    if (this.isActorConfirmedInAdjust(actor)) {
      return { ok: false, error: 'تم تأكيد تشكيلتك بالفعل.' };
    }
    if (slotA === slotB) {
      return { ok: false, error: 'اختر مركزين مختلفين للتبديل.' };
    }

    const player = this.state.players[actor];
    const slots = this.getFormationSlots(actor);
    const metaA = slots.find((s) => s.slotId === slotA);
    const metaB = slots.find((s) => s.slotId === slotB);
    if (!metaA || !metaB) {
      return { ok: false, error: 'أحد المراكز غير صالح في هذه الخطة.' };
    }

    const pickA = player.picks.find((p) => p.slotId === slotA);
    const pickB = player.picks.find((p) => p.slotId === slotB);
    if (!pickA || !pickB) {
      return { ok: false, error: 'لا يوجد لاعب في أحد المركزين للتبديل.' };
    }

    pickA.slotId = metaB.slotId;
    pickA.position = metaB.position;
    pickA.slotRole = metaB.role;
    pickA.positionPenalty = getRoleFitPenalty(pickA.player.roleLabel, metaB.role);

    pickB.slotId = metaA.slotId;
    pickB.position = metaA.position;
    pickB.slotRole = metaA.role;
    pickB.positionPenalty = getRoleFitPenalty(pickB.player.roleLabel, metaA.role);

    this.recalculateAllStats();

    this.logEvent(
      'LINEUP',
      actor,
      `بدّل ${player.name} مركزي ${pickA.player.nameAr} و${pickB.player.nameAr}.`
    );

    return {
      ok: true,
      notice: `تم تبديل ${pickA.player.nameAr} ↔ ${pickB.player.nameAr}`,
    };
  }

  public changeLineupFormation(actor: PlayerId, formation: FormationId): ActionResult {
    if (!this.isAdjustmentPhase()) {
      return { ok: false, error: 'تغيير الخطة متاح فقط في فترة التشكيلة أو الاستراحة.' };
    }
    if (this.state.mode === 'LOCAL' && actor !== this.state.lineupTurn) {
      return { ok: false, error: 'ليس دورك لتعديل الخطة.' };
    }
    if (this.isActorConfirmedInAdjust(actor)) {
      return { ok: false, error: 'تم تأكيد تشكيلتك بالفعل.' };
    }
    if (!ALL_FORMATIONS.includes(formation)) {
      return { ok: false, error: 'خطة غير صالحة.' };
    }

    const player = this.state.players[actor];
    if (!player.secretSetup) {
      player.secretSetup = { formation, tactic: 'BALANCED', depth: 'BALANCED', confirmed: true };
    } else {
      player.secretSetup.formation = formation;
    }

    const newSlots = FORMATION_SLOTS[formation][this.state.challenge.squadSize];
    const remainingPicks = [...player.picks];
    const assignedSlotIds = new Set<string>();
    const assignedPicks = new Set<DraftedPick>();

    for (const slot of newSlots) {
      const idx = remainingPicks.findIndex(
        (pk) => !assignedPicks.has(pk) && pk.player.roleLabel === slot.role
      );
      if (idx !== -1) {
        const pk = remainingPicks[idx];
        pk.slotId = slot.slotId;
        pk.position = slot.position;
        pk.slotRole = slot.role;
        pk.positionPenalty = 0;
        assignedSlotIds.add(slot.slotId);
        assignedPicks.add(pk);
      }
    }

    for (const slot of newSlots) {
      if (assignedSlotIds.has(slot.slotId)) continue;
      const idx = remainingPicks.findIndex(
        (pk) => !assignedPicks.has(pk) && pk.player.position === slot.position
      );
      if (idx !== -1) {
        const pk = remainingPicks[idx];
        pk.slotId = slot.slotId;
        pk.position = slot.position;
        pk.slotRole = slot.role;
        pk.positionPenalty = getRoleFitPenalty(pk.player.roleLabel, slot.role);
        assignedSlotIds.add(slot.slotId);
        assignedPicks.add(pk);
      }
    }

    for (const slot of newSlots) {
      if (assignedSlotIds.has(slot.slotId)) continue;
      const unassigned = remainingPicks.filter((pk) => !assignedPicks.has(pk));
      if (unassigned.length === 0) break;
      unassigned.sort(
        (a, b) =>
          getRoleFitPenalty(a.player.roleLabel, slot.role) -
          getRoleFitPenalty(b.player.roleLabel, slot.role)
      );
      const pk = unassigned[0];
      pk.slotId = slot.slotId;
      pk.position = slot.position;
      pk.slotRole = slot.role;
      pk.positionPenalty = getRoleFitPenalty(pk.player.roleLabel, slot.role);
      assignedSlotIds.add(slot.slotId);
      assignedPicks.add(pk);
    }

    this.recalculateAllStats();
    this.logEvent('LINEUP', actor, `غيّر ${player.name} الخطة إلى ${formation}.`);
    return { ok: true, notice: `تم تغيير الخطة إلى ${formation}` };
  }

  public changeLineupTactic(actor: PlayerId, tactic: TacticId): ActionResult {
    if (!this.isAdjustmentPhase()) {
      return { ok: false, error: 'تغيير الأسلوب متاح فقط في فترة التشكيلة أو الاستراحة.' };
    }
    if (this.state.mode === 'LOCAL' && actor !== this.state.lineupTurn) {
      return { ok: false, error: 'ليس دورك لتعديل الأسلوب.' };
    }
    if (this.isActorConfirmedInAdjust(actor)) {
      return { ok: false, error: 'تم تأكيد تشكيلتك بالفعل.' };
    }
    if (!ALL_TACTICS.includes(tactic)) {
      return { ok: false, error: 'أسلوب لعب غير صالح.' };
    }

    const player = this.state.players[actor];
    if (!player.secretSetup) {
      player.secretSetup = { formation: '4-3-3', tactic, depth: 'BALANCED', confirmed: true };
    } else {
      player.secretSetup.tactic = tactic;
    }

    this.recalculateAllStats();
    this.logEvent('LINEUP', actor, `عدّل ${player.name} أسلوب اللعب إلى "${TACTIC_META[tactic].name}".`);
    return { ok: true, notice: `تم اختيار أسلوب "${TACTIC_META[tactic].name}"` };
  }

  public changeLineupDepth(actor: PlayerId, depth: DefensiveDepth): ActionResult {
    if (!this.isAdjustmentPhase()) {
      return { ok: false, error: 'تغيير عمق خط الدفاع متاح فقط في فترة التشكيلة أو الاستراحة.' };
    }
    if (this.state.mode === 'LOCAL' && actor !== this.state.lineupTurn) {
      return { ok: false, error: 'ليس دورك لتعديل عمق الدفاع.' };
    }
    if (this.isActorConfirmedInAdjust(actor)) {
      return { ok: false, error: 'تم تأكيد تشكيلتك بالفعل.' };
    }
    if (!ALL_DEPTHS.includes(depth)) {
      return { ok: false, error: 'عمق خط دفاع غير صالح.' };
    }

    const player = this.state.players[actor];
    if (!player.secretSetup) {
      player.secretSetup = { formation: '4-3-3', tactic: 'BALANCED', depth, confirmed: true };
    } else {
      player.secretSetup.depth = depth;
    }

    this.recalculateAllStats();
    this.logEvent('LINEUP', actor, `عدّل ${player.name} عمق خط الدفاع إلى "${DEPTH_META[depth].name}".`);
    return { ok: true, notice: `تم ضبط عمق الدفاع على "${DEPTH_META[depth].name}"` };
  }

  public confirmLineup(actor: PlayerId): ActionResult {
    if (this.state.phase !== 'LINEUP_SETUP') {
      return { ok: false, error: 'فترة تجهيز التشكيلة غير نشطة حالياً.' };
    }
    if (this.state.mode === 'LOCAL' && actor !== this.state.lineupTurn) {
      return { ok: false, error: 'ليس دورك لتأكيد التشكيلة.' };
    }

    this.state.players[actor].lineupConfirmed = true;
    this.logEvent('LINEUP', actor, `أكد ${this.state.players[actor].name} جاهزية تشكيلته النهائية.`);

    if (this.state.mode === 'LOCAL') {
      if (actor === 'p1') {
        this.state.lineupTurn = 'p2';
        this.state.phase = 'PASS_DEVICE';
        this.state.passTargetPlayer = 'p2';
        this.state.passReason = 'مرر الجهاز للمدرب الثاني لضبط تشكيلته ومدربه وأسلوب لعبه قبل البداية.';
        return { ok: true, notice: 'تم تأكيد تشكيلتك! مرر الجهاز للخصم.' };
      }
      this.startFirstHalf();
      return { ok: true, notice: 'اكتمل تجهيز التشكيلتين — انطلق الشوط الأول!' };
    }

    if (this.state.mode === 'SOLO_AI') {
      this.startFirstHalf();
      return { ok: true, notice: 'انطلق الشوط الأول!' };
    }

    if (this.state.players.p1.lineupConfirmed && this.state.players.p2.lineupConfirmed) {
      this.startFirstHalf();
      return { ok: true, notice: 'أكد المدربان الجاهزية — انطلق الشوط الأول!' };
    }

    return { ok: true, notice: 'تم تأكيد تشكيلتك. في انتظار تأكيد الخصم أو انتهاء الوقت...' };
  }

  public enterHalftime(): void {
    if (this.state.phase !== 'SIMULATING_H1') return;
    this.state.phase = 'HALFTIME_ADJUST';
    this.state.lineupTurn = 'p1';
    this.state.timeRemaining = this.state.halftimeSeconds;
    this.state.players.p1.halftimeConfirmed = false;
    this.state.players.p2.halftimeConfirmed = this.state.mode === 'SOLO_AI';

    if (this.state.mode === 'SOLO_AI' && this.state.simulation) {
      // Smart AI halftime adjustment based on scoreline
      const aiSetup = this.state.players.p2.secretSetup;
      if (aiSetup) {
        if (this.state.simulation.finalScore.p2 < this.state.simulation.finalScore.p1) {
          aiSetup.tactic = this.rng() < 0.5 ? 'GEGENPRESS' : 'HIGH_PRESS';
          aiSetup.depth = 'HIGH';
        } else if (this.state.simulation.finalScore.p2 > this.state.simulation.finalScore.p1 + 1) {
          aiSetup.tactic = 'LOW_BLOCK';
          aiSetup.depth = 'DEEP';
        }
      }
      this.recalculateAllStats();
    }
    this.logEvent('PHASE', 'SYSTEM', `استراحة بين الشوطين (${this.state.halftimeSeconds} ثانية لتعديلات المدربين).`);
  }

  public confirmHalftime(actor: PlayerId): ActionResult {
    if (this.state.phase !== 'HALFTIME_ADJUST') {
      return { ok: false, error: 'فترة الاستراحة غير نشطة حالياً.' };
    }
    if (this.state.mode === 'LOCAL' && actor !== this.state.lineupTurn) {
      return { ok: false, error: 'ليس دورك الآن.' };
    }

    this.state.players[actor].halftimeConfirmed = true;
    this.logEvent('LINEUP', actor, `أتم ${this.state.players[actor].name} تعديلات الاستراحة.`);

    if (this.state.mode === 'LOCAL') {
      if (actor === 'p1') {
        this.state.lineupTurn = 'p2';
        this.state.phase = 'PASS_DEVICE';
        this.state.passTargetPlayer = 'p2';
        this.state.passReason = 'مرر الجهاز للمدرب الثاني لإجراء تعديلاته قبل انطلاق الشوط الثاني.';
        return { ok: true, notice: 'مرر الجهاز للمدرب الثاني.' };
      }
      this.startSecondHalf();
      return { ok: true, notice: 'انطلق الشوط الثاني!' };
    }

    if (this.state.mode === 'SOLO_AI') {
      this.startSecondHalf();
      return { ok: true, notice: 'انطلق الشوط الثاني!' };
    }

    if (this.state.players.p1.halftimeConfirmed && this.state.players.p2.halftimeConfirmed) {
      this.startSecondHalf();
      return { ok: true, notice: 'انطلق الشوط الثاني!' };
    }

    return { ok: true, notice: 'تم تأكيد تعديلاتك. في انتظار الخصم...' };
  }

  private startFirstHalf(): void {
    this.recalculateAllStats();
    this.state.currentChoice = null;
    this.state.simulation = this.generateFirstHalfSimulation();
    this.state.phase = 'SIMULATING_H1';
    this.logEvent(
      'MATCH',
      'SYSTEM',
      `انطلق الشوط الأول بين ${this.state.players.p1.name} و${this.state.players.p2.name}!`
    );
  }

  private startSecondHalf(): void {
    this.recalculateAllStats();
    if (!this.state.simulation || this.state.simulation.halfCompleted < 1) {
      this.state.simulation = this.generateFirstHalfSimulation();
    }
    this.state.simulation = this.generateSecondHalfSimulation(this.state.simulation);
    this.state.phase = 'SIMULATING_H2';
    this.logEvent('MATCH', 'SYSTEM', 'انطلق الشوط الثاني بتعديلات المدربين!');
  }

  public tickSecond(): { timedOut: boolean; actor: PlayerId | null; message?: string } {
    if (this.state.phase === 'PLAYING') {
      this.state.timeRemaining = Math.max(0, this.state.timeRemaining - 1);
      if (this.state.timeRemaining === 0) {
        const actor = this.state.currentTurn;
        const actorName = this.state.players[actor].name;
        this.passTurn(actor);
        return {
          timedOut: true,
          actor,
          message: `انتهى وقت ${actorName}! تم الاختيار التلقائي ونقل الدور.`,
        };
      }
      return { timedOut: false, actor: null };
    }

    if (this.state.phase === 'MANAGER_DRAFT') {
      this.state.timeRemaining = Math.max(0, this.state.timeRemaining - 1);
      if (this.state.timeRemaining === 0) {
        if (this.state.mode === 'LOCAL') {
          const actor = this.state.managerTurn;
          if (!this.state.players[actor].managerConfirmed) {
            this.pickManager(actor, this.chooseBestManagerFor(actor));
          }
          return { timedOut: true, actor, message: `انتهى وقت اختيار المدرب لـ ${this.state.players[actor].name}.` };
        }
        if (!this.state.players.p1.managerConfirmed) {
          this.state.players.p1.managerId = this.chooseBestManagerFor('p1');
          this.state.players.p1.managerConfirmed = true;
        }
        if (!this.state.players.p2.managerConfirmed) {
          this.state.players.p2.managerId = this.chooseBestManagerFor('p2');
          this.state.players.p2.managerConfirmed = true;
        }
        this.beginLineupSetupPhase();
        return { timedOut: true, actor: 'p1', message: 'انتهى وقت اختيار المدرب! تم التعيين تلقائياً.' };
      }
      return { timedOut: false, actor: null };
    }

    if (this.state.phase === 'LINEUP_SETUP') {
      this.state.timeRemaining = Math.max(0, this.state.timeRemaining - 1);
      if (this.state.timeRemaining === 0) {
        if (this.state.mode === 'LOCAL' && !this.state.players.p1.lineupConfirmed) {
          this.state.players.p1.lineupConfirmed = true;
          this.state.lineupTurn = 'p2';
          this.state.phase = 'PASS_DEVICE';
          this.state.passTargetPlayer = 'p2';
          this.state.passReason = 'انتهى وقت المدرب الأول. مرر الجهاز للمدرب الثاني لضبط تشكيلته.';
          return { timedOut: true, actor: 'p1', message: 'انتهت دقيقة تجهيز التشكيلة للمدرب الأول!' };
        }
        this.state.players.p1.lineupConfirmed = true;
        this.state.players.p2.lineupConfirmed = true;
        this.startFirstHalf();
        return { timedOut: true, actor: 'p1', message: 'انتهت دقيقة تجهيز التشكيلة! انطلق الشوط الأول.' };
      }
      return { timedOut: false, actor: null };
    }

    if (this.state.phase === 'HALFTIME_ADJUST') {
      this.state.timeRemaining = Math.max(0, this.state.timeRemaining - 1);
      if (this.state.timeRemaining === 0) {
        if (this.state.mode === 'LOCAL' && !this.state.players.p1.halftimeConfirmed) {
          this.state.players.p1.halftimeConfirmed = true;
          this.state.lineupTurn = 'p2';
          this.state.phase = 'PASS_DEVICE';
          this.state.passTargetPlayer = 'p2';
          this.state.passReason = 'انتهى وقت الاستراحة للمدرب الأول. مرر الجهاز للمدرب الثاني.';
          return { timedOut: true, actor: 'p1', message: 'انتهى وقت استراحة المدرب الأول.' };
        }
        this.state.players.p1.halftimeConfirmed = true;
        this.state.players.p2.halftimeConfirmed = true;
        this.startSecondHalf();
        return { timedOut: true, actor: 'p1', message: 'انتهى وقت الاستراحة! انطلق الشوط الثاني.' };
      }
      return { timedOut: false, actor: null };
    }

    return { timedOut: false, actor: null };
  }

  private advanceTurn(): void {
    const p1Done = this.state.players.p1.picks.length >= this.state.totalPicksPerPlayer;
    const p2Done = this.state.players.p2.picks.length >= this.state.totalPicksPerPlayer;

    if (p1Done && p2Done) {
      this.beginManagerDraftPhase();
      return;
    }

    const next = otherPlayer(this.state.currentTurn);
    const nextDone = this.state.players[next].picks.length >= this.state.totalPicksPerPlayer;
    this.state.currentTurn = nextDone ? this.state.currentTurn : next;
    this.state.roundNumber =
      Math.floor((this.state.players.p1.picks.length + this.state.players.p2.picks.length) / 2) + 1;
    this.state.timeRemaining = this.state.turnSeconds;
    this.prepareTurnOptions();
  }

  public finishSimulation(): void {
    if (this.state.phase !== 'SIMULATING_H2' && this.state.phase !== 'SIMULATING_H1') return;
    if (!this.state.simulation) {
      this.state.simulation = this.generateFirstHalfSimulation();
    }
    if (this.state.simulation.halfCompleted < 2) {
      this.state.simulation = this.generateSecondHalfSimulation(this.state.simulation);
    }
    this.state.phase = 'MATCH_FINISHED';
    const sim = this.state.simulation;
    const winner = sim.winner ?? (sim.finalScore.p1 >= sim.finalScore.p2 ? 'p1' : 'p2');
    const winName = this.state.players[winner].name;
    this.logEvent(
      'MATCH',
      winner,
      `انتهت المباراة بفوز ${winName} (${this.state.players.p1.name} ${sim.finalScore.p1} - ${sim.finalScore.p2} ${this.state.players.p2.name})${
        sim.wentToPenalties && sim.penaltiesScore
          ? ` بركلات الترجيح (${sim.penaltiesScore.p1} - ${sim.penaltiesScore.p2})`
          : ''
      }!`
    );
  }

  public endMatchEarly(): void {
    if (this.state.phase === 'LOBBY' || this.state.phase === 'MATCH_FINISHED') return;
    this.recalculateAllStats();
    if (!this.state.simulation) {
      this.state.simulation = this.generateFirstHalfSimulation();
    }
    if (this.state.simulation.halfCompleted < 2) {
      this.state.simulation = this.generateSecondHalfSimulation(this.state.simulation);
    }
    this.state.phase = 'MATCH_FINISHED';
    this.logEvent('PHASE', 'SYSTEM', 'تم إنهاء المباراة وحساب النتيجة النهائية.');
  }

  public chooseAIMove(): { playerId: string | null } {
    if (this.state.phase !== 'PLAYING' || this.state.currentTurn !== 'p2') {
      return { playerId: null };
    }
    const ai = this.state.players.p2;
    const choice = this.state.currentChoice;
    if (!choice || choice.options.length === 0) return { playerId: null };

    const scored = choice.options.map((candidate) => {
      let score = candidate.ovr;
      for (const existing of ai.picks) {
        if (existing.player.club === candidate.club) score += 2.6;
        if (existing.player.nation === candidate.nation) score += 1.6;
        if (existing.player.league === candidate.league) score += 1.4;
      }
      score += this.rng() * 1.2;
      return { id: candidate.id, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return { playerId: scored[0]?.id ?? null };
  }

  public recalculateAllStats(): void {
    this.state.players.p1.stats = this.computeTeamStats(this.state.players.p1);
    this.state.players.p2.stats = this.computeTeamStats(this.state.players.p2);
  }

  private computeTeamStats(player: PlayerState): TeamStats {
    const squadSize = this.state.challenge.squadSize;
    const thresholds = CHEMISTRY_THRESHOLDS[squadSize];
    const maxChemistry = squadSize * 3;
    const picks = player.picks;

    if (picks.length === 0) {
      return createEmptyStats(squadSize);
    }

    // Count clubs, nations, leagues ONLY from players in their natural role (positionPenalty === 0)
    const clubCounts = new Map<string, number>();
    const nationCounts = new Map<string, number>();
    const leagueCounts = new Map<string, number>();

    for (const pk of picks) {
      if (pk.positionPenalty > 0) continue; // Out-of-position players contribute 0 to chemistry!
      clubCounts.set(pk.player.club, (clubCounts.get(pk.player.club) ?? 0) + 1);
      nationCounts.set(pk.player.nation, (nationCounts.get(pk.player.nation) ?? 0) + 1);
      leagueCounts.set(pk.player.league, (leagueCounts.get(pk.player.league) ?? 0) + 1);
    }

    // FIFA/EA FC Manager Bonus: +1 nation & +1 league
    const manager = player.managerId
      ? BUILT_IN_MANAGERS.find((m) => m.id === player.managerId) ?? null
      : null;
    if (manager) {
      nationCounts.set(manager.nation, (nationCounts.get(manager.nation) ?? 0) + 1);
      leagueCounts.set(manager.league, (leagueCounts.get(manager.league) ?? 0) + 1);
    }

    let chemistryScore = 0;
    let chemistryBoostTotal = 0;
    const perSlotChem: Record<string, 0 | 1 | 2 | 3> = {};

    for (const pk of picks) {
      if (pk.positionPenalty > 0) {
        pk.chemistryPoints = 0;
        perSlotChem[pk.slotId] = 0;
        continue;
      }
      const cPts = thresholdPoints(clubCounts.get(pk.player.club) ?? 0, thresholds.club);
      const nPts = thresholdPoints(nationCounts.get(pk.player.nation) ?? 0, thresholds.nation);
      const lPts = thresholdPoints(leagueCounts.get(pk.player.league) ?? 0, thresholds.league);
      const pts = Math.min(3, cPts + nPts + lPts) as 0 | 1 | 2 | 3;
      pk.chemistryPoints = pts;
      perSlotChem[pk.slotId] = pts;
      chemistryScore += pts;
      chemistryBoostTotal += pts;
    }

    // Build top group threshold entries for UI progress strip
    const entries: ChemistryThresholdEntry[] = [];
    for (const [label, count] of clubCounts.entries()) {
      if (count >= 1) {
        entries.push({
          key: `club:${label}`,
          kind: 'CLUB',
          label,
          count,
          points: thresholdPoints(count, thresholds.club),
          thresholds: thresholds.club,
          nextAt: nextThreshold(count, thresholds.club),
        });
      }
    }
    for (const [label, count] of nationCounts.entries()) {
      if (count >= 1) {
        entries.push({
          key: `nation:${label}`,
          kind: 'NATION',
          label,
          count,
          points: thresholdPoints(count, thresholds.nation),
          thresholds: thresholds.nation,
          nextAt: nextThreshold(count, thresholds.nation),
        });
      }
    }
    for (const [label, count] of leagueCounts.entries()) {
      if (count >= 1) {
        entries.push({
          key: `league:${label}`,
          kind: 'LEAGUE',
          label,
          count,
          points: thresholdPoints(count, thresholds.league),
          thresholds: thresholds.league,
          nextAt: nextThreshold(count, thresholds.league),
        });
      }
    }
    entries.sort((a, b) => b.points - a.points || b.count - a.count);
    const topGroups = entries.slice(0, 8);

    const eff = (p: DraftedPick) => Math.max(1, p.player.ovr - p.positionPenalty + p.chemistryPoints);
    const baseEff = (p: DraftedPick) => Math.max(1, p.player.ovr - p.positionPenalty);

    const avg = (arr: number[], fallback: number) =>
      arr.length === 0 ? fallback : Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);

    const baseSumRatings = picks.reduce((sum, p) => sum + baseEff(p), 0);
    const sumRatings = picks.reduce((sum, p) => sum + eff(p), 0);
    const positionPenaltyTotal = picks.reduce((sum, p) => sum + p.positionPenalty, 0);
    const ovr = avg(picks.map(eff), 0);

    const fwds = picks.filter((p) => p.position === 'FWD');
    const mids = picks.filter((p) => p.position === 'MID');
    const defs = picks.filter((p) => p.position === 'DEF');
    const gks = picks.filter((p) => p.position === 'GK');

    // Chemistry diamonds boost relevant in-match stats (+1 per diamond -> up to +3 OVR / +6 key feeling)
    const atk = avg(
      fwds.map((p) => Math.round(p.player.ratings.sho * 0.55 + p.player.ratings.pac * 0.45 - p.positionPenalty + p.chemistryPoints * 1.4)),
      Math.max(0, ovr - 4)
    );
    const mid = avg(
      mids.map((p) => Math.round(p.player.ratings.pas * 0.6 + baseEff(p) * 0.4 + p.chemistryPoints * 1.4)),
      Math.max(0, ovr - 3)
    );
    const def = avg(
      defs.map((p) => Math.round(p.player.ratings.def * 0.65 + p.player.ratings.phy * 0.35 - p.positionPenalty + p.chemistryPoints * 1.4)),
      Math.max(0, ovr - 4)
    );
    const gk = avg(gks.map(eff), Math.max(0, ovr - 5));

    // Calculate realistic Tactic Fit (0..100) based purely on squad attributes
    const tactic = player.secretSetup?.tactic ?? 'BALANCED';
    const avgAttr = (fn: (p: DraftedPick) => number) =>
      picks.length === 0 ? 75 : picks.reduce((s, p) => s + fn(p), 0) / picks.length;

    const avgPac = avgAttr((p) => p.player.ratings.pac);
    const avgPhy = avgAttr((p) => p.player.ratings.phy);
    const avgPas = avgAttr((p) => p.player.ratings.pas);
    const avgDef = avgAttr((p) => (p.position === 'FWD' ? 60 : p.player.ratings.def));
    const fwdPacSho = fwds.length === 0 ? 80 : fwds.reduce((s, p) => s + (p.player.ratings.pac + p.player.ratings.sho) / 2, 0) / fwds.length;
    const chemPct = (chemistryScore / maxChemistry) * 100;

    let rawFit = 75;
    switch (tactic) {
      case 'BALANCED':
        rawFit = (avgPac + avgPhy + avgPas + avgDef) * 0.21 + chemPct * 0.16;
        break;
      case 'HIGH_PRESS':
        rawFit = avgPac * 0.5 + avgPhy * 0.5;
        break;
      case 'GEGENPRESS':
        rawFit = avgPac * 0.35 + avgPhy * 0.4 + avgDef * 0.25;
        break;
      case 'TIKI_TAKA':
        rawFit = avgPas * 0.72 + chemPct * 0.28;
        break;
      case 'COUNTER':
        rawFit = fwdPacSho * 0.55 + avgDef * 0.45;
        break;
      case 'WING_PLAY':
        rawFit = avgPac * 0.48 + avgPas * 0.34 + fwdPacSho * 0.18;
        break;
      case 'LONG_BALL':
        rawFit = avgPhy * 0.4 + fwdPacSho * 0.35 + avgPas * 0.25;
        break;
      case 'LOW_BLOCK':
        rawFit = avgDef * 0.6 + avgPhy * 0.4;
        break;
    }
    const tacticFit = clamp(Math.round(rawFit), 45, 99);

    return {
      atk,
      mid,
      def,
      gk,
      ovr,
      baseSumRatings,
      sumRatings,
      chemistryScore,
      maxChemistry,
      chemistry: Math.round((chemistryScore / maxChemistry) * 100),
      chemistryBoostTotal,
      positionPenaltyTotal,
      tacticFit,
      totalPower: sumRatings,
      topGroups,
      perSlotChem,
    };
  }

  private generateTacticProfiles(player: PlayerState) {
    const tactic: TacticId = player.secretSetup?.tactic ?? 'BALANCED';
    const depth: DefensiveDepth = player.secretSetup?.depth ?? 'BALANCED';
    const fit = player.stats.tacticFit / 100; // 0.45 .. 0.99

    const baseByTactic: Record<
      TacticId,
      {
        possMod: number;
        atkChanceMod: number;
        xgQualityMod: number;
        defShieldMod: number;
        fatigueStartMin: number | null;
        cornerBoost: number;
        counterVuln: number;
        yellowBoost: number;
      }
    > = {
      BALANCED: { possMod: 1.0, atkChanceMod: 1.0, xgQualityMod: 1.0, defShieldMod: 1.0, fatigueStartMin: null, cornerBoost: 1.0, counterVuln: 1.0, yellowBoost: 1.0 },
      HIGH_PRESS: { possMod: 1.07, atkChanceMod: 1.15, xgQualityMod: 1.04, defShieldMod: 0.91, fatigueStartMin: 66, cornerBoost: 1.1, counterVuln: 1.2, yellowBoost: 1.15 },
      GEGENPRESS: { possMod: 1.11, atkChanceMod: 1.22, xgQualityMod: 1.08, defShieldMod: 0.87, fatigueStartMin: 60, cornerBoost: 1.15, counterVuln: 1.26, yellowBoost: 1.38 },
      TIKI_TAKA: { possMod: 1.2, atkChanceMod: 1.05, xgQualityMod: 1.03, defShieldMod: 1.03, fatigueStartMin: null, cornerBoost: 0.95, counterVuln: 1.05, yellowBoost: 0.9 },
      COUNTER: { possMod: 0.86, atkChanceMod: 0.94, xgQualityMod: 1.18, defShieldMod: 1.09, fatigueStartMin: null, cornerBoost: 0.9, counterVuln: 0.88, yellowBoost: 1.05 },
      WING_PLAY: { possMod: 1.02, atkChanceMod: 1.11, xgQualityMod: 1.03, defShieldMod: 0.96, fatigueStartMin: null, cornerBoost: 1.45, counterVuln: 1.12, yellowBoost: 0.98 },
      LONG_BALL: { possMod: 0.82, atkChanceMod: 0.96, xgQualityMod: 1.11, defShieldMod: 1.04, fatigueStartMin: null, cornerBoost: 1.18, counterVuln: 0.92, yellowBoost: 1.08 },
      LOW_BLOCK: { possMod: 0.78, atkChanceMod: 0.81, xgQualityMod: 0.92, defShieldMod: 1.22, fatigueStartMin: null, cornerBoost: 0.8, counterVuln: 0.78, yellowBoost: 1.12 },
    };

    const depthMod: Record<
      DefensiveDepth,
      { poss: number; atk: number; def: number; counterVuln: number; fatigueMin: number | null }
    > = {
      DEEP: { poss: 0.94, atk: 0.93, def: 1.08, counterVuln: 0.86, fatigueMin: null },
      BALANCED: { poss: 1.0, atk: 1.0, def: 1.0, counterVuln: 1.0, fatigueMin: null },
      HIGH: { poss: 1.05, atk: 1.07, def: 0.95, counterVuln: 1.16, fatigueMin: null },
      AGGRESSIVE: { poss: 1.09, atk: 1.13, def: 0.9, counterVuln: 1.28, fatigueMin: 66 },
    };

    const b = baseByTactic[tactic];
    const d = depthMod[depth];
    const fatigueStartMin =
      b.fatigueStartMin !== null && d.fatigueMin !== null
        ? Math.min(b.fatigueStartMin, d.fatigueMin)
        : b.fatigueStartMin ?? d.fatigueMin;

    return {
      tactic,
      depth,
      fit,
      possMod: b.possMod * d.poss,
      atkChanceMod: b.atkChanceMod * d.atk,
      xgQualityMod: b.xgQualityMod,
      defShieldMod: b.defShieldMod * d.def,
      fatigueStartMin,
      cornerBoost: b.cornerBoost,
      counterVuln: b.counterVuln * d.counterVuln,
      yellowBoost: b.yellowBoost,
    };
  }

  private initGoalCounts() {
    const map: Record<string, { playerId: string; team: PlayerId; name: string; role: ExactRole; goals: number; assists: number; saves: number; yellows: number }> = {};
    for (const tid of ['p1', 'p2'] as const) {
      for (const pk of this.state.players[tid].picks) {
        map[`${tid}:${pk.player.id}`] = {
          playerId: pk.player.id,
          team: tid,
          name: pk.player.nameAr,
          role: pk.slotRole,
          goals: 0,
          assists: 0,
          saves: 0,
          yellows: 0,
        };
      }
    }
    return map;
  }

  private simulateActionSlice(
    sim: MatchSimulation,
    minutes: number[],
    half: 1 | 2 | 3,
    rng: () => number
  ) {
    const p1 = this.state.players.p1;
    const p2 = this.state.players.p2;
    const s1 = p1.stats;
    const s2 = p2.stats;
    const tp1 = this.generateTacticProfiles(p1);
    const tp2 = this.generateTacticProfiles(p2);
    const goalCounts = sim.internal!.goalCounts;

    const pickByRole = (team: PlayerId, weights: Record<'FWD' | 'MID' | 'DEF' | 'GK', number>): DraftedPick => {
      const picks = this.state.players[team].picks;
      const bag: DraftedPick[] = [];
      for (const pk of picks) {
        const w = weights[pk.position] ?? 1;
        for (let i = 0; i < w; i++) bag.push(pk);
      }
      return bag[Math.floor(rng() * bag.length)] ?? picks[0];
    };

    const pickGK = (team: PlayerId): DraftedPick =>
      this.state.players[team].picks.find((p) => p.position === 'GK') ?? this.state.players[team].picks[0];

    const record = (team: PlayerId, playerId: string, field: 'goals' | 'assists' | 'saves' | 'yellows') => {
      const entry = goalCounts[`${team}:${playerId}`];
      if (entry) entry[field] += 1;
    };

    let momentum = sim.internal!.momentum;
    let fatigueLoggedP1 = false;
    let fatigueLoggedP2 = false;

    for (const min of minutes) {
      // Fatigue kick-in based on playing style (Gegenpress/High Press) & Aggressive depth
      const fat1 =
        tp1.fatigueStartMin !== null && min >= tp1.fatigueStartMin
          ? tp1.tactic === 'GEGENPRESS'
            ? 0.85 + tp1.fit * 0.08
            : 0.88 + tp1.fit * 0.08
          : 1.0;
      const fat2 =
        tp2.fatigueStartMin !== null && min >= tp2.fatigueStartMin
          ? tp2.tactic === 'GEGENPRESS'
            ? 0.85 + tp2.fit * 0.08
            : 0.88 + tp2.fit * 0.08
          : 1.0;

      if (!fatigueLoggedP1 && tp1.fatigueStartMin !== null && min >= tp1.fatigueStartMin + 2) {
        fatigueLoggedP1 = true;
        sim.events.push({
          minute: min,
          half,
          type: 'FATIGUE',
          team: 'p1',
          description: `تراجع بدني ملحوظ لـ ${p1.name} بسبب كثافة "${TACTIC_META[tp1.tactic].name}" وعمق دفاع ${DEPTH_META[tp1.depth].value}!`,
          scoreAfter: { ...sim.finalScore },
          xgAfter: { p1: round2(sim.xg.p1), p2: round2(sim.xg.p2) },
          momentum,
        });
      } else if (!fatigueLoggedP2 && tp2.fatigueStartMin !== null && min >= tp2.fatigueStartMin + 2) {
        fatigueLoggedP2 = true;
        sim.events.push({
          minute: min,
          half,
          type: 'FATIGUE',
          team: 'p2',
          description: `تراجع بدني ملحوظ لـ ${p2.name} بعد ضغط طويل (${TACTIC_META[tp2.tactic].name}).`,
          scoreAfter: { ...sim.finalScore },
          xgAfter: { p1: round2(sim.xg.p1), p2: round2(sim.xg.p2) },
          momentum,
        });
      }

      // Dynamic attack share from midfield control, attack volume, and opponent fatigue
      const effAtk1 = s1.atk * tp1.atkChanceMod * fat1;
      const effAtk2 = s2.atk * tp2.atkChanceMod * fat2;
      const midShare1 = (s1.mid * tp1.possMod * fat1) / Math.max(1, s1.mid * tp1.possMod * fat1 + s2.mid * tp2.possMod * fat2);
      const p1AttackShare = clamp(midShare1 * 0.55 + (effAtk1 / Math.max(1, effAtk1 + effAtk2)) * 0.45, 0.28, 0.72);

      const attacker: PlayerId = rng() < p1AttackShare ? 'p1' : 'p2';
      const defender: PlayerId = otherPlayer(attacker);
      const atkStats = attacker === 'p1' ? s1 : s2;
      const defStats = defender === 'p1' ? s1 : s2;
      const atkTp = attacker === 'p1' ? tp1 : tp2;
      const defTp = defender === 'p1' ? tp1 : tp2;
      const atkFat = attacker === 'p1' ? fat1 : fat2;
      const defFat = defender === 'p1' ? fat1 : fat2;

      // Choose realistic chance archetype driven by playing style
      const archRoll = rng();
      const cornerCutoff = 0.14 * atkTp.cornerBoost;
      const chanceType: 'COUNTER' | 'CORNER' | 'LONG' | 'PEN' | 'OPEN' =
        atkTp.tactic === 'COUNTER' && archRoll < 0.34
          ? 'COUNTER'
          : atkTp.tactic === 'LONG_BALL' && archRoll < 0.28
            ? 'COUNTER'
            : atkTp.tactic === 'LONG_BALL' && archRoll < 0.46
              ? 'LONG'
              : archRoll < cornerCutoff
                ? 'CORNER'
                : archRoll < cornerCutoff + 0.14
                  ? 'LONG'
                  : archRoll < cornerCutoff + 0.20
                    ? 'PEN'
                    : 'OPEN';

      // Counter gets bonus against High/Aggressive line depth & high-pressing styles!
      const spaceBonus = chanceType === 'COUNTER' ? defTp.counterVuln : 1.0;

      // Realistic Expected Goal (xG) value for this chance
      const baseXg =
        chanceType === 'PEN'
          ? 0.76
          : chanceType === 'COUNTER'
            ? 0.34
            : chanceType === 'OPEN'
              ? 0.24
              : chanceType === 'CORNER'
                ? 0.17
                : 0.08;

      const qualityRatio = (atkStats.atk * atkTp.xgQualityMod * atkFat * spaceBonus) / Math.max(40, defStats.def * defTp.defShieldMod * defFat);
      const eventXg = round2(clamp(baseXg * qualityRatio, 0.05, 0.82));

      const scorerPick = pickByRole(
        attacker,
        chanceType === 'CORNER' ? { FWD: 4, MID: 2, DEF: 4, GK: 0 } : { FWD: 6, MID: 3, DEF: 1, GK: 0 }
      );
      const assistPick = this.state.players[attacker].picks.find(
        (p) => p.player.id !== scorerPick.player.id && p.position !== 'GK'
      );
      const gkPick = pickGK(defender);

      // Accumulate shot & xG stats
      sim.shots[attacker] += 1;
      sim.xg[attacker] = round2(sim.xg[attacker] + eventXg);
      if (chanceType === 'CORNER') sim.corners[attacker] += 1;

      const gkFactor = clamp((defStats.gk - 80) * 0.008, -0.04, 0.11);
      const goalProb = clamp(eventXg - gkFactor, 0.04, 0.78);
      const roll = rng();

      if (roll < goalProb) {
        sim.shotsOnTarget[attacker] += 1;
        sim.finalScore[attacker] += 1;
        record(attacker, scorerPick.player.id, 'goals');
        if (chanceType !== 'PEN' && assistPick && rng() > 0.22) {
          record(attacker, assistPick.player.id, 'assists');
        }
        momentum = clamp(momentum + (attacker === 'p1' ? 15 : -15), -48, 48);

        const descByType =
          chanceType === 'PEN'
            ? `ركلة جزاء ينفذها ${scorerPick.player.nameAr} بنجاح!`
            : chanceType === 'COUNTER'
              ? `هجمة مرتدة خاطفة! ${scorerPick.player.nameAr} يستغل المساحات ويسجل (xG ${eventXg.toFixed(2)})!`
              : chanceType === 'CORNER'
                ? `من ركلة ركنية متقنة، رأسية ${scorerPick.player.nameAr} تهز الشباك (xG ${eventXg.toFixed(2)})!`
                : chanceType === 'LONG'
                  ? `صاروخية من خارج منطقة الجزاء عن طريق ${scorerPick.player.nameAr} (xG ${eventXg.toFixed(2)})!`
                  : `هدف رائع لـ ${scorerPick.player.nameAr}${assistPick ? ` بصناعة ${assistPick.player.nameAr}` : ''} (xG ${eventXg.toFixed(2)})!`;

        sim.events.push({
          minute: min,
          half,
          type: chanceType === 'PEN' ? 'PENALTY' : 'GOAL',
          team: attacker,
          playerName: scorerPick.player.nameAr,
          assistName: chanceType !== 'PEN' ? assistPick?.player.nameAr : undefined,
          xg: eventXg,
          description: `هدف لـ ${this.state.players[attacker].name}! ${descByType} (${p1.name} ${sim.finalScore.p1} - ${sim.finalScore.p2} ${p2.name})`,
          scoreAfter: { ...sim.finalScore },
          xgAfter: { p1: round2(sim.xg.p1), p2: round2(sim.xg.p2) },
          momentum,
        });
      } else if (roll < goalProb + 0.30) {
        sim.shotsOnTarget[attacker] += 1;
        sim.saves[defender] += 1;
        record(defender, gkPick.player.id, 'saves');
        momentum = clamp(momentum + (attacker === 'p1' ? 5 : -5), -48, 48);
        sim.events.push({
          minute: min,
          half,
          type: 'SAVE',
          team: defender,
          playerName: gkPick.player.nameAr,
          xg: eventXg,
          description: `تصدٍ حاسم من ${gkPick.player.nameAr} يحرم ${scorerPick.player.nameAr} من هدف محقق (xG ${eventXg.toFixed(2)})!`,
          scoreAfter: { ...sim.finalScore },
          xgAfter: { p1: round2(sim.xg.p1), p2: round2(sim.xg.p2) },
          momentum,
        });
      } else if (roll < goalProb + 0.40) {
        sim.events.push({
          minute: min,
          half,
          type: 'POST',
          team: attacker,
          playerName: scorerPick.player.nameAr,
          xg: eventXg,
          description: `العارضة تتصدى لتسديدة ${scorerPick.player.nameAr} وتضيع أخطر فرص ${this.state.players[attacker].name}!`,
          scoreAfter: { ...sim.finalScore },
          xgAfter: { p1: round2(sim.xg.p1), p2: round2(sim.xg.p2) },
          momentum,
        });
      } else if (roll < goalProb + 0.40 + 0.12 * defTp.yellowBoost) {
        const defPick = pickByRole(defender, { FWD: 0, MID: 4, DEF: 6, GK: 0 });
        sim.yellowCards[defender] += 1;
        record(defender, defPick.player.id, 'yellows');
        sim.events.push({
          minute: min,
          half,
          type: 'YELLOW',
          team: defender,
          playerName: defPick.player.nameAr,
          description: `بطاقة صفراء لـ ${defPick.player.nameAr} لإيقاف تحول هجومي خطير.`,
          scoreAfter: { ...sim.finalScore },
          xgAfter: { p1: round2(sim.xg.p1), p2: round2(sim.xg.p2) },
          momentum,
        });
      } else {
        sim.events.push({
          minute: min,
          half,
          type: chanceType === 'CORNER' ? 'CORNER' : 'CHANCE',
          team: attacker,
          playerName: scorerPick.player.nameAr,
          xg: eventXg,
          description:
            chanceType === 'CORNER'
              ? `ركلة ركنية لـ ${this.state.players[attacker].name} يبعدها دفاع ${this.state.players[defender].name}.`
              : `هجمة منظمة لـ ${this.state.players[attacker].name} تنتهي بتسديدة من ${scorerPick.player.nameAr} بجوار القائم.`,
          scoreAfter: { ...sim.finalScore },
          xgAfter: { p1: round2(sim.xg.p1), p2: round2(sim.xg.p2) },
          momentum: clamp(momentum + (attacker === 'p1' ? 2 : -2), -48, 48),
        });
      }
    }

    sim.internal!.momentum = momentum;
  }

  private generateFirstHalfSimulation(): MatchSimulation {
    const seed = Math.floor(this.rng() * 1_000_000_000);
    const rng = createRng(seed);
    const p1 = this.state.players.p1;
    const p2 = this.state.players.p2;
    const tp1 = this.generateTacticProfiles(p1);
    const tp2 = this.generateTacticProfiles(p2);

    const mid1 = Math.max(40, p1.stats.mid * tp1.possMod);
    const mid2 = Math.max(40, p2.stats.mid * tp2.possMod);
    const p1Poss = clamp(Math.round((mid1 / (mid1 + mid2)) * 100), 32, 68);

    const sim: MatchSimulation = {
      seed,
      halfCompleted: 1,
      finalScore: { p1: 0, p2: 0 },
      winner: null,
      wentToExtraTime: false,
      wentToPenalties: false,
      penaltyKicks: [],
      events: [],
      h1EventCount: 0,
      possession: { p1: p1Poss, p2: 100 - p1Poss },
      xg: { p1: 0, p2: 0 },
      shots: { p1: 0, p2: 0 },
      shotsOnTarget: { p1: 0, p2: 0 },
      saves: { p1: 0, p2: 0 },
      corners: { p1: 0, p2: 0 },
      yellowCards: { p1: 0, p2: 0 },
      playerRatings: [],
      mvp: { team: 'p1', name: '', rating: 7.0, reason: '' },
      summaryNotes: [],
      internal: { goalCounts: this.initGoalCounts(), momentum: 0 },
    };

    sim.events.push({
      minute: 1,
      half: 1,
      type: 'KICKOFF',
      team: null,
      description: `صافرة البداية! ${p1.name} (تناغم ${p1.stats.chemistryScore}/${p1.stats.maxChemistry}) ضد ${p2.name} (تناغم ${p2.stats.chemistryScore}/${p2.stats.maxChemistry}).`,
      scoreAfter: { p1: 0, p2: 0 },
      xgAfter: { p1: 0, p2: 0 },
      momentum: 0,
    });

    this.simulateActionSlice(sim, [6, 13, 21, 29, 36, 43], 1, rng);

    sim.events.push({
      minute: 45,
      half: 1,
      type: 'HALFTIME',
      team: null,
      description: `نهاية الشوط الأول — ${p1.name} ${sim.finalScore.p1} - ${sim.finalScore.p2} ${p2.name} (xG: ${sim.xg.p1.toFixed(2)} - ${sim.xg.p2.toFixed(2)}).`,
      scoreAfter: { ...sim.finalScore },
      xgAfter: { p1: round2(sim.xg.p1), p2: round2(sim.xg.p2) },
      momentum: sim.internal!.momentum,
    });

    sim.h1EventCount = sim.events.length;
    return sim;
  }

  private generateSecondHalfSimulation(existing: MatchSimulation): MatchSimulation {
    const rng = createRng(existing.seed + 777);
    const p1 = this.state.players.p1;
    const p2 = this.state.players.p2;
    const tp1 = this.generateTacticProfiles(p1);
    const tp2 = this.generateTacticProfiles(p2);

    // Blend H2 possession smoothly with halftime tactic changes
    const mid1 = Math.max(40, p1.stats.mid * tp1.possMod);
    const mid2 = Math.max(40, p2.stats.mid * tp2.possMod);
    const h2Poss1 = clamp(Math.round((mid1 / (mid1 + mid2)) * 100), 32, 68);
    const totalPoss1 = Math.round((existing.possession.p1 + h2Poss1) / 2);
    existing.possession = { p1: totalPoss1, p2: 100 - totalPoss1 };

    existing.events.push({
      minute: 46,
      half: 2,
      type: 'SECOND_HALF',
      team: null,
      description: `بداية الشوط الثاني! ${p1.name} بـ "${TACTIC_META[tp1.tactic].name}" (عمق ${DEPTH_META[tp1.depth].value}) ضد ${p2.name} بـ "${TACTIC_META[tp2.tactic].name}" (عمق ${DEPTH_META[tp2.depth].value}).`,
      scoreAfter: { ...existing.finalScore },
      xgAfter: { p1: round2(existing.xg.p1), p2: round2(existing.xg.p2) },
      momentum: existing.internal!.momentum,
    });

    this.simulateActionSlice(existing, [52, 60, 68, 75, 83, 89], 2, rng);

    if (existing.finalScore.p1 === existing.finalScore.p2) {
      existing.wentToExtraTime = true;
      existing.events.push({
        minute: 90,
        half: 3,
        type: 'EXTRA_TIME',
        team: null,
        description: `تعادل بعد 90 دقيقة (${p1.name} ${existing.finalScore.p1} - ${existing.finalScore.p2} ${p2.name})! أشواط إضافية.`,
        scoreAfter: { ...existing.finalScore },
        xgAfter: { p1: round2(existing.xg.p1), p2: round2(existing.xg.p2) },
        momentum: existing.internal!.momentum,
      });
      this.simulateActionSlice(existing, [98, 108, 117], 3, rng);
    }

    let winner: PlayerId;
    if (existing.finalScore.p1 > existing.finalScore.p2) {
      winner = 'p1';
    } else if (existing.finalScore.p2 > existing.finalScore.p1) {
      winner = 'p2';
    } else {
      existing.wentToPenalties = true;
      existing.penaltiesScore = { p1: 0, p2: 0 };
      existing.events.push({
        minute: 120,
        half: 3,
        type: 'PENALTY',
        team: null,
        description: 'استمر التعادل! ركلات الترجيح تحسم البطل.',
        scoreAfter: { ...existing.finalScore },
        xgAfter: { p1: round2(existing.xg.p1), p2: round2(existing.xg.p2) },
        momentum: 0,
      });

      const shoot = (team: PlayerId, order: number) => {
        const picks = this.state.players[team].picks;
        const taker = picks[Math.floor(rng() * picks.length)]?.player.nameAr ?? 'لاعب';
        const bonus = (team === 'p1' ? p1.stats.gk : p2.stats.gk) < (team === 'p1' ? p2.stats.gk : p1.stats.gk) ? -0.04 : 0.04;
        const scored = rng() < clamp(0.76 + bonus, 0.62, 0.88);
        if (scored) existing.penaltiesScore![team] += 1;
        existing.penaltyKicks.push({
          order,
          team,
          taker,
          scored,
          description: scored ? `سجل ${taker} ركلة الترجيح!` : `أهدر ${taker} الركلة!`,
        });
      };

      for (let round = 1; round <= 5; round++) {
        shoot('p1', round * 2 - 1);
        shoot('p2', round * 2);
      }
      let sdOrder = 11;
      while (existing.penaltiesScore.p1 === existing.penaltiesScore.p2 && sdOrder < 25) {
        shoot('p1', sdOrder++);
        shoot('p2', sdOrder++);
      }
      if (existing.penaltiesScore.p1 === existing.penaltiesScore.p2) {
        existing.penaltiesScore.p1 += 1;
      }
      winner = existing.penaltiesScore.p1 > existing.penaltiesScore.p2 ? 'p1' : 'p2';
    }

    existing.winner = winner;
    existing.halfCompleted = 2;

    existing.events.push({
      minute: existing.wentToExtraTime ? 120 : 90,
      half: existing.wentToExtraTime ? 3 : 2,
      type: 'FULLTIME',
      team: winner,
      description:
        existing.wentToPenalties && existing.penaltiesScore
          ? `صافرة النهاية! فاز ${this.state.players[winner].name} بركلات الترجيح (${p1.name} ${existing.penaltiesScore.p1} - ${existing.penaltiesScore.p2} ${p2.name})!`
          : `صافرة النهاية! ${this.state.players[winner].name} يحسم المباراة بنتيجة ${p1.name} ${existing.finalScore.p1} - ${existing.finalScore.p2} ${p2.name}!`,
      scoreAfter: { ...existing.finalScore },
      xgAfter: { p1: round2(existing.xg.p1), p2: round2(existing.xg.p2) },
      momentum: winner === 'p1' ? 40 : -40,
    });

    // Compute realistic player match ratings (out of 10)
    const ratings: SimPlayerRating[] = [];
    for (const entry of Object.values(existing.internal!.goalCounts)) {
      const won = entry.team === winner;
      const conceded = entry.team === 'p1' ? existing.finalScore.p2 : existing.finalScore.p1;
      let r = 6.6 + (won ? 0.45 : -0.2);
      r += entry.goals * 1.15 + entry.assists * 0.7 + entry.saves * 0.42 - entry.yellows * 0.35;
      if ((entry.role === 'GK' || entry.role === 'CB') && conceded === 0) r += 0.65;
      else if (entry.role === 'GK' && conceded >= 3) r -= 0.6;
      r = clamp(Math.round(r * 10) / 10, 5.2, 9.9);
      ratings.push({
        playerId: entry.playerId,
        nameAr: entry.name,
        team: entry.team,
        role: entry.role,
        rating: r,
        goals: entry.goals,
        assists: entry.assists,
        saves: entry.saves,
        yellows: entry.yellows,
      });
    }
    ratings.sort((a, b) => b.rating - a.rating);
    existing.playerRatings = ratings;

    const top = ratings[0];
    existing.mvp = top
      ? {
          team: top.team,
          name: top.nameAr,
          rating: top.rating,
          reason:
            top.goals > 0 || top.assists > 0
              ? `${top.goals} هدف${top.assists > 0 ? ` · ${top.assists} صناعة` : ''}`
              : top.saves > 0
                ? `${top.saves} تصديات حاسمة`
                : 'أداء تكتيكي متوازن',
        }
      : { team: winner, name: 'نجم اللقاء', rating: 7.5, reason: 'حسم المواجهة' };

    existing.summaryNotes = [];
    if (p1.stats.chemistryScore !== p2.stats.chemistryScore) {
      const better = p1.stats.chemistryScore > p2.stats.chemistryScore ? p1 : p2;
      existing.summaryNotes.push(
        `أفضلية تناغم لـ ${better.name} (${better.stats.chemistryScore}/${better.stats.maxChemistry} ماسة تناغم · +${better.stats.chemistryBoostTotal} على مجموع الطاقات).`
      );
    }
    existing.summaryNotes.push(
      `الأهداف المتوقعة (xG): ${p1.name} ${existing.xg.p1.toFixed(2)} — ${existing.xg.p2.toFixed(2)} ${p2.name}.`
    );

    return existing;
  }

  public sanitizeForPlayer(viewer: PlayerId | 'SPECTATOR'): SanitizedMatchState {
    const revealAll =
      this.state.phase === 'MATCH_FINISHED' ||
      this.state.phase === 'SIMULATING_H1' ||
      this.state.phase === 'SIMULATING_H2';

    const sanitizePlayer = (p: PlayerState): SanitizedPlayerState => {
      const isSelf = viewer === p.id;
      const revealSecret = isSelf || revealAll;

      const secretSetup = p.secretSetup
        ? revealSecret
          ? {
              formation: p.secretSetup.formation,
              tactic: p.secretSetup.tactic,
              depth: p.secretSetup.depth ?? 'BALANCED',
              confirmed: p.secretSetup.confirmed,
              hidden: false,
            }
          : {
              formation: null,
              tactic: null,
              depth: null,
              confirmed: p.secretSetup.confirmed,
              hidden: true,
            }
        : null;

      return {
        ...p,
        secretSetup,
        managerOptions: isSelf || revealAll ? p.managerOptions : [],
      };
    };

    const sanitizedSim = this.state.simulation
      ? (({ internal: _internal, ...rest }) => rest)(this.state.simulation)
      : null;

    return {
      ...this.state,
      players: {
        p1: sanitizePlayer(this.state.players.p1),
        p2: sanitizePlayer(this.state.players.p2),
      },
      simulation: sanitizedSim,
      viewerRole: viewer,
    };
  }

  private logEvent(
    type: 'PHASE' | 'PICK' | 'LINEUP' | 'TIMEOUT' | 'SETUP' | 'MATCH',
    actor: PlayerId | 'SYSTEM',
    message: string
  ): void {
    this.state.gameEvents.push({
      id: uid('ev'),
      timestamp: Date.now(),
      type,
      actor,
      message,
    });
  }

  private logScoreEvent(actor: PlayerId, delta: number, reason: string): void {
    const totalAfter = this.state.players[actor].stats.totalPower;
    this.state.scoreEvents.push({
      id: uid('sc'),
      actor,
      delta,
      reason,
      totalAfter,
    });
  }
}
