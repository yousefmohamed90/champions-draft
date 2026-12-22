export type MatchPhase =
  | 'LOBBY'
  | 'WAITING_FOR_OPPONENT'
  | 'PRE_ROUND_BRIEF'
  | 'PASS_DEVICE'
  | 'PLAYING'
  | 'MANAGER_DRAFT'
  | 'LINEUP_SETUP'
  | 'SIMULATING_H1'
  | 'HALFTIME_ADJUST'
  | 'SIMULATING_H2'
  | 'MATCH_FINISHED';

export type GameMode = 'LOCAL' | 'SOLO_AI' | 'ONLINE';

export type PlayerId = 'p1' | 'p2';

export type PositionGroup = 'GK' | 'DEF' | 'MID' | 'FWD';

export type ExactRole =
  | 'GK'
  | 'CB'
  | 'LB'
  | 'RB'
  | 'CDM'
  | 'CM'
  | 'CAM'
  | 'LW'
  | 'RW'
  | 'ST';

export type FormationId =
  | '4-3-3'
  | '4-3-3-A'
  | '4-2-3-1'
  | '4-1-2-1-2'
  | '4-4-2'
  | '4-4-1-1'
  | '4-2-2-2'
  | '3-5-2'
  | '3-4-2-1'
  | '5-2-1-2';

export type TacticId =
  | 'BALANCED'
  | 'HIGH_PRESS'
  | 'GEGENPRESS'
  | 'TIKI_TAKA'
  | 'COUNTER'
  | 'WING_PLAY'
  | 'LONG_BALL'
  | 'LOW_BLOCK';

export type DefensiveDepth = 'DEEP' | 'BALANCED' | 'HIGH' | 'AGGRESSIVE';

export interface PlayerRatings {
  pac: number;
  sho: number;
  pas: number;
  def: number;
  phy: number;
}

export interface FootballPlayer {
  id: string;
  nameAr: string;
  nameEn: string;
  aliases: string[];
  position: PositionGroup;
  roleLabel: ExactRole;
  ovr: number;
  ratings: PlayerRatings;
  club: string;
  clubEn: string;
  league: string;
  nation: string;
  nationCode: string;
  era: 'MODERN' | 'LEGEND';
  tags: string[];
  shirtNumber: number;
}

export interface ManagerDef {
  id: string;
  nameAr: string;
  nameEn: string;
  league: string;
  nation: string;
  nationCode: string;
  preferredTactic: TacticId;
}

export interface DraftChallenge {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  squadSize: 5 | 7 | 11;
  filterTags?: string[];
  filterLeagues?: string[];
  filterClubs?: string[];
  eraOnly?: 'MODERN' | 'LEGEND';
  isCustom?: boolean;
}

export interface FormationSlot {
  slotId: string;
  position: PositionGroup;
  role: ExactRole;
  label: string;
  x: number;
  y: number;
}

export interface SecretSetup {
  formation: FormationId;
  tactic: TacticId;
  depth?: DefensiveDepth;
  confirmed: boolean;
}

export interface SanitizedSecretSetup {
  formation: FormationId | null;
  tactic: TacticId | null;
  depth?: DefensiveDepth | null;
  confirmed: boolean;
  hidden: boolean;
}

export interface DraftedPick {
  slotId: string;
  position: PositionGroup;
  slotRole: ExactRole;
  player: FootballPlayer;
  positionPenalty: number; // 0 if natural role, >0 if out of position
  chemistryPoints: 0 | 1 | 2 | 3; // FIFA/EA FC diamonds (0..3)
  draftOrder: number;
}

export const LINEUP_DURATION_SECONDS = 60;
export const HALFTIME_DURATION_SECONDS = 60;

/**
 * EA FC / FIFA Chemistry Thresholds by squad size.
 * Original EA FC 11v11 thresholds: Club 2/4/7, Nation 2/5/8, League 3/5/8.
 */
export const CHEMISTRY_THRESHOLDS: Record<
  5 | 7 | 11,
  { club: [number, number, number]; nation: [number, number, number]; league: [number, number, number] }
> = {
  11: { club: [2, 4, 7], nation: [2, 5, 8], league: [3, 5, 8] },
  7: { club: [2, 3, 5], nation: [2, 4, 5], league: [2, 4, 6] },
  5: { club: [2, 3, 4], nation: [2, 3, 4], league: [2, 3, 4] },
};

export interface ChemistryThresholdEntry {
  key: string;
  kind: 'CLUB' | 'NATION' | 'LEAGUE';
  label: string;
  count: number;
  points: 0 | 1 | 2 | 3;
  thresholds: [number, number, number];
  nextAt: number | null;
}

export interface TeamStats {
  atk: number;
  mid: number;
  def: number;
  gk: number;
  ovr: number;
  baseSumRatings: number; // Sum of raw OVR minus position penalties (before chem boost)
  sumRatings: number; // Sum of effective ratings AFTER chemistry boost
  chemistryScore: number; // 0..maxChemistry (EA FC style: 0..33 for 11v11)
  maxChemistry: number; // 33 for 11v11, 21 for 7v7, 15 for 5v5
  chemistry: number; // percentage 0..100
  chemistryBoostTotal: number; // total +OVR gained from diamonds
  positionPenaltyTotal: number;
  tacticFit: number; // 0..100 how well the squad's attributes suit the selected tactic
  totalPower: number; // sumRatings (effective ratings with chem boost - position penalties)
  topGroups: ChemistryThresholdEntry[];
  perSlotChem: Record<string, 0 | 1 | 2 | 3>;
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  isAI: boolean;
  connected: boolean;
  secretSetup: SecretSetup | null;
  managerId: string | null;
  managerOptions: string[];
  managerConfirmed: boolean;
  picks: DraftedPick[];
  lineupConfirmed: boolean;
  halftimeConfirmed: boolean;
  stats: TeamStats;
}

export interface SanitizedPlayerState extends Omit<PlayerState, 'secretSetup'> {
  secretSetup: SanitizedSecretSetup | null;
}

export interface GameEventLog {
  id: string;
  timestamp: number;
  type: 'PHASE' | 'PICK' | 'LINEUP' | 'TIMEOUT' | 'SETUP' | 'MATCH';
  actor: PlayerId | 'SYSTEM';
  message: string;
}

export interface ScoreEventLog {
  id: string;
  actor: PlayerId;
  delta: number;
  reason: string;
  totalAfter: number;
}

export type SimEventType =
  | 'KICKOFF'
  | 'GOAL'
  | 'SAVE'
  | 'CHANCE'
  | 'CORNER'
  | 'YELLOW'
  | 'POST'
  | 'TACTIC'
  | 'FATIGUE'
  | 'HALFTIME'
  | 'SECOND_HALF'
  | 'EXTRA_TIME'
  | 'PENALTY'
  | 'FULLTIME';

export interface SimEvent {
  minute: number;
  half: 1 | 2 | 3; // 3 = extra time / penalties
  type: SimEventType;
  team: PlayerId | null;
  playerName?: string;
  assistName?: string;
  xg?: number; // Expected goal value for shot/chance events
  description: string;
  scoreAfter: { p1: number; p2: number };
  xgAfter: { p1: number; p2: number };
  momentum: number; // -50 (p2) to +50 (p1)
}

export interface PenaltyKick {
  order: number;
  team: PlayerId;
  taker: string;
  scored: boolean;
  description: string;
}

export interface SimPlayerRating {
  playerId: string;
  nameAr: string;
  team: PlayerId;
  role: ExactRole;
  rating: number; // 5.0 .. 10.0
  goals: number;
  assists: number;
  saves: number;
  yellows: number;
}

export interface MatchSimulation {
  seed: number;
  halfCompleted: 0 | 1 | 2;
  finalScore: { p1: number; p2: number };
  winner: PlayerId | null; // null at halftime
  wentToExtraTime: boolean;
  wentToPenalties: boolean;
  penaltiesScore?: { p1: number; p2: number };
  penaltyKicks: PenaltyKick[];
  events: SimEvent[]; // Cumulative events (H1 during SIMULATING_H1/HALFTIME, H1+H2 during SIMULATING_H2/FINISHED)
  h1EventCount: number; // Index split between H1 and H2
  possession: { p1: number; p2: number };
  xg: { p1: number; p2: number };
  shots: { p1: number; p2: number };
  shotsOnTarget: { p1: number; p2: number };
  saves: { p1: number; p2: number };
  corners: { p1: number; p2: number };
  yellowCards: { p1: number; p2: number };
  playerRatings: SimPlayerRating[];
  mvp: { team: PlayerId; name: string; rating: number; reason: string };
  summaryNotes: string[];
  internal?: {
    goalCounts: Record<string, { playerId: string; team: PlayerId; name: string; role: ExactRole; goals: number; assists: number; saves: number; yellows: number }>;
    momentum: number;
  };
}

export interface DraftSlotChoice {
  targetSlot: FormationSlot;
  options: FootballPlayer[];
}

export interface MatchState {
  matchId: string;
  roomCode: string | null;
  mode: GameMode;
  phase: MatchPhase;
  challenge: DraftChallenge;
  turnSeconds: number;
  lineupSeconds: number;
  halftimeSeconds: number;
  timeRemaining: number;
  currentTurn: PlayerId;
  managerTurn: PlayerId;
  lineupTurn: PlayerId;
  passTargetPlayer: PlayerId | null;
  passReason: string | null;
  currentChoice: DraftSlotChoice | null;
  draftedPlayerIds: string[];
  players: { p1: PlayerState; p2: PlayerState };
  gameEvents: GameEventLog[];
  scoreEvents: ScoreEventLog[];
  simulation: MatchSimulation | null;
  roundNumber: number;
  totalPicksPerPlayer: number;
  createdAt: number;
}

export interface SanitizedMatchState extends Omit<MatchState, 'players' | 'simulation'> {
  players: { p1: SanitizedPlayerState; p2: SanitizedPlayerState };
  simulation: Omit<MatchSimulation, 'internal'> | null;
  viewerRole: PlayerId | 'SPECTATOR';
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  notice?: string;
}

export interface RoomCreatePayload {
  playerName: string;
  challengeId: string;
  turnSeconds: number;
  customChallenges?: DraftChallenge[];
  customPlayers?: FootballPlayer[];
}

export interface RoomJoinPayload {
  roomCode: string;
  playerName: string;
}

export interface RoomRejoinPayload {
  roomCode: string;
  token: string;
}

export interface ServerToClientEvents {
  'room:state': (state: SanitizedMatchState) => void;
  'room:tick': (payload: { timeRemaining: number; currentTurn: PlayerId; phase: MatchPhase }) => void;
  'room:notice': (payload: { type: 'info' | 'success' | 'warning' | 'error'; message: string }) => void;
  'room:error': (payload: { message: string }) => void;
  'room:joined': (payload: { roomCode: string; playerId: PlayerId; token: string; state: SanitizedMatchState }) => void;
  'room:presence': (payload: { p1Connected: boolean; p2Connected: boolean }) => void;
  'turn:timeout': (payload: { actor: PlayerId; message: string }) => void;
}

export interface ClientToServerEvents {
  'room:create': (payload: RoomCreatePayload, ack?: (res: { ok: boolean; error?: string; roomCode?: string; token?: string }) => void) => void;
  'room:join': (payload: RoomJoinPayload, ack?: (res: { ok: boolean; error?: string; roomCode?: string; token?: string }) => void) => void;
  'room:rejoin': (payload: RoomRejoinPayload, ack?: (res: { ok: boolean; error?: string }) => void) => void;
  'room:leave': () => void;
  'brief:ready': () => void;
  'draft:pick': (payload: { playerId: string }, ack?: (res: ActionResult) => void) => void;
  'draft:pickByName': (payload: { query: string }, ack?: (res: ActionResult) => void) => void;
  'manager:pick': (payload: { managerId: string }, ack?: (res: ActionResult) => void) => void;
  'turn:pass': (ack?: (res: ActionResult) => void) => void;
  'lineup:swap': (payload: { slotA: string; slotB: string }, ack?: (res: ActionResult) => void) => void;
  'lineup:formation': (payload: { formation: FormationId }, ack?: (res: ActionResult) => void) => void;
  'lineup:tactic': (payload: { tactic: TacticId }, ack?: (res: ActionResult) => void) => void;
  'lineup:depth': (payload: { depth: DefensiveDepth }, ack?: (res: ActionResult) => void) => void;
  'lineup:manager': (payload: { managerId: string | null }, ack?: (res: ActionResult) => void) => void;
  'lineup:ready': (ack?: (res: ActionResult) => void) => void;
  'sim:h1Done': () => void;
  'halftime:ready': (ack?: (res: ActionResult) => void) => void;
  'sim:finish': () => void;
  'match:end': () => void;
  'match:rematch': () => void;
}

export interface CustomContentBundle {
  players: FootballPlayer[];
  challenges: DraftChallenge[];
}

export const ALL_FORMATIONS: FormationId[] = [
  '4-3-3',
  '4-3-3-A',
  '4-2-3-1',
  '4-1-2-1-2',
  '4-4-2',
  '4-4-1-1',
  '4-2-2-2',
  '3-5-2',
  '3-4-2-1',
  '5-2-1-2',
];

export const ALL_TACTICS: TacticId[] = [
  'BALANCED',
  'HIGH_PRESS',
  'GEGENPRESS',
  'TIKI_TAKA',
  'COUNTER',
  'WING_PLAY',
  'LONG_BALL',
  'LOW_BLOCK',
];

export const ALL_DEPTHS: DefensiveDepth[] = ['DEEP', 'BALANCED', 'HIGH', 'AGGRESSIVE'];

export const FORMATION_META: Record<
  FormationId,
  { label: string; fifaName: string; desc: string; category: 'متوازنة' | 'هجومية' | 'وسط' | 'دفاعية' }
> = {
  '4-3-3': {
    label: '4-3-3',
    fifaName: '4-3-3 (2) Holding',
    desc: 'توازن مثالي بأجنحة وارتكاز ثابت أمام الدفاع',
    category: 'متوازنة',
  },
  '4-3-3-A': {
    label: '4-3-3 (4)',
    fifaName: '4-3-3 (4) Attack',
    desc: 'أشهر خطة هجومية بوجود صانع ألعاب حر خلف المهاجم',
    category: 'هجومية',
  },
  '4-2-3-1': {
    label: '4-2-3-1',
    fifaName: '4-2-3-1 Narrow',
    desc: 'أمان بـ 2 ارتكاز وهجوم مرن',
    category: 'متوازنة',
  },
  '4-1-2-1-2': {
    label: '4-1-2-1-2',
    fifaName: '4-1-2-1-2 (2) Diamond',
    desc: 'ماسة ضيقة تسيطر على العمق مع ثنائي هجوم قاتل',
    category: 'وسط',
  },
  '4-4-2': {
    label: '4-4-2',
    fifaName: '4-4-2 Flat',
    desc: 'كلاسيكية متماسكة بصفّين من أربعة لاعبين ومهاجمَين',
    category: 'متوازنة',
  },
  '4-4-1-1': {
    label: '4-4-1-1',
    fifaName: '4-4-1-1 (2)',
    desc: 'ربط سلس بين الوسط والهجوم عبر صانع الألعاب',
    category: 'وسط',
  },
  '4-2-2-2': {
    label: '4-2-2-2',
    fifaName: '4-2-2-2 Meta',
    desc: 'ثنائي ارتكاز + صانعَي ألعاب + مهاجمَين للتحولات السريعة',
    category: 'هجومية',
  },
  '3-5-2': {
    label: '3-5-2',
    fifaName: '3-5-2',
    desc: 'كثافة وسطية ضخمة مع ظهيرَي طرف ومهاجمَين',
    category: 'وسط',
  },
  '3-4-2-1': {
    label: '3-4-2-1',
    fifaName: '3-4-2-1',
    desc: 'مرونة هجومية ثلاثية مع تغطية ثلاثية في الدفاع',
    category: 'هجومية',
  },
  '5-2-1-2': {
    label: '5-2-1-2',
    fifaName: '5-2-1-2',
    desc: 'حصن دفاعي بخمسة لاعبين ومرتدات سريعة نحو المهاجمَين',
    category: 'دفاعية',
  },
};

export const DEPTH_META: Record<
  DefensiveDepth,
  { value: number; name: string; desc: string; tone: string }
> = {
  DEEP: {
    value: 25,
    name: 'عميق (25)',
    desc: 'تأمين منطقة الجزاء وتقليل المرتدات',
    tone: 'text-sky-300',
  },
  BALANCED: {
    value: 50,
    name: 'متوازن (50)',
    desc: 'ارتفاع طبيعي للخط الدفاعي بدون مخاطرة',
    tone: 'text-emerald-300',
  },
  HIGH: {
    value: 70,
    name: 'متقدم (70)',
    desc: 'مصيدة تسلل وضغط مبكر في نصف الخصم',
    tone: 'text-amber-300',
  },
  AGGRESSIVE: {
    value: 90,
    name: 'ضاغط جداً (90)',
    desc: 'خنق الخصم مع مخاطرة أكبر بالمساحات والإرهاق',
    tone: 'text-red-300',
  },
};

export const TACTIC_META: Record<
  TacticId,
  { name: string; fifaName: string; shortDesc: string; strength: string; tradeoff: string; keyAttrs: string }
> = {
  BALANCED: {
    name: 'متوازن',
    fifaName: 'Balanced',
    shortDesc: 'إيقاع طبيعي يتكيف مع مجريات المباراة بدون تطرف',
    strength: 'ثبات بدني وتكتيكي طوال الـ 90 دقيقة',
    tradeoff: 'لا يمنح تفوقاً كاسحاً في جانب محدد',
    keyAttrs: 'كل الخطوط · التناغم',
  },
  HIGH_PRESS: {
    name: 'ضغط عالي',
    fifaName: 'High Press',
    shortDesc: 'ضغط متقدم لاسترجاع الكرة وصناعة فرص سريعة',
    strength: 'زيادة الفرص في أول 60 دقيقة',
    tradeoff: 'إرهاق بعد د65 ومساحات خلف الدفاع',
    keyAttrs: 'السرعة · البدني',
  },
  GEGENPRESS: {
    name: 'ضغط عكسي (Gegenpress)',
    fifaName: 'Counter-Press',
    shortDesc: 'استرجاع شرس وفوري للكرة خلال 5 ثوانٍ من فقدانها',
    strength: 'أعلى ضغط هجومي وفرص قريبة من المرمى',
    tradeoff: 'أكبر استنزاف بدني بعد د60 وكروت صفراء أكثر',
    keyAttrs: 'البدني · السرعة · الدفاع',
  },
  TIKI_TAKA: {
    name: 'استحواذ (تيكي تاكا)',
    fifaName: 'Short Passing',
    shortDesc: 'تمريرات قصيرة وسيطرة على وسط الملعب',
    strength: 'استحواذ أعلى وتقليل فرص الخصم',
    tradeoff: 'إيقاع أبطأ أمام التكتلات الدفاعية',
    keyAttrs: 'التمرير · التناغم',
  },
  COUNTER: {
    name: 'هجوم مرتد',
    fifaName: 'Counter / Direct',
    shortDesc: 'دفاع منظم وتحولات سريعة خلف خطوط الخصم',
    strength: 'خطورة مضاعفة في المساحات الواسعة',
    tradeoff: 'نسبة استحواذ أقل',
    keyAttrs: 'السرعة · التسديد',
  },
  WING_PLAY: {
    name: 'اللعب على الأطراف',
    fifaName: 'Wing Play',
    shortDesc: 'توسيع الملعب واستغلال الأجنحة والعرضيات المتقنة',
    strength: 'زيادة الفرص من الجناحين وركنيات أكثر',
    tradeoff: 'كثافة أقل في عمق الوسط أمام التيكي تاكا',
    keyAttrs: 'السرعة · التمرير',
  },
  LONG_BALL: {
    name: 'كرات طويلة مباشرة',
    fifaName: 'Long Ball',
    shortDesc: 'تمريرات طولية مباغتة تتخطى خط وسط الخصم',
    strength: 'كسر ضغط الخصم بفرص مباشرة سريعة',
    tradeoff: 'فقدان أسهل للكرة واستحواذ منخفض',
    keyAttrs: 'البدني · التسديد · التمرير',
  },
  LOW_BLOCK: {
    name: 'تكتل دفاعي',
    fifaName: 'Park the Bus',
    shortDesc: 'إغلاق العمق وحماية منطقة الجزاء بكثافة',
    strength: 'تقليل خطورة تسديدات الخصم (xG)',
    tradeoff: 'فرص هجومية أقل واستحواذ منخفض',
    keyAttrs: 'الدفاع · البدني',
  },
};

export const POSITION_LABEL: Record<PositionGroup, string> = {
  GK: 'حارس مرمى',
  DEF: 'دفاع',
  MID: 'خط وسط',
  FWD: 'هجوم',
};

export const ROLE_LABEL: Record<ExactRole, string> = {
  GK: 'حارس مرمى',
  CB: 'قلب دفاع',
  LB: 'باك شمال (ظهير أيسر)',
  RB: 'باك يمين (ظهير أيمن)',
  CDM: 'وسط دفاعي (ارتكاز)',
  CM: 'وسط ملعب',
  CAM: 'صانع ألعاب',
  LW: 'جناح أيسر',
  RW: 'جناح أيمن',
  ST: 'مهاجم صريح',
};

export const ROLE_SHORT_AR: Record<ExactRole, string> = {
  GK: 'حارس',
  CB: 'قلب دفاع',
  LB: 'باك شمال',
  RB: 'باك يمين',
  CDM: 'ارتكاز',
  CM: 'وسط',
  CAM: 'صانع ألعاب',
  LW: 'جناح أيسر',
  RW: 'جناح أيمن',
  ST: 'مهاجم',
};

export const ROLE_TO_GROUP: Record<ExactRole, PositionGroup> = {
  GK: 'GK',
  CB: 'DEF',
  LB: 'DEF',
  RB: 'DEF',
  CDM: 'MID',
  CM: 'MID',
  CAM: 'MID',
  LW: 'FWD',
  RW: 'FWD',
  ST: 'FWD',
};

export function getRoleFitPenalty(playerRole: ExactRole, slotRole: ExactRole): number {
  if (playerRole === slotRole) return 0;
  if (playerRole === 'GK' || slotRole === 'GK') return 12;
  if (ROLE_TO_GROUP[playerRole] === ROLE_TO_GROUP[slotRole]) return 2;
  if (
    (playerRole === 'LW' && slotRole === 'CAM') ||
    (playerRole === 'RW' && slotRole === 'CAM') ||
    (playerRole === 'CAM' && (slotRole === 'LW' || slotRole === 'RW' || slotRole === 'ST'))
  ) {
    return 3;
  }
  return 6;
}

export const FORMATION_SLOTS: Record<FormationId, Record<5 | 7 | 11, FormationSlot[]>> = {
  '4-3-3': {
    11: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 90 },
      { slotId: 'lb', position: 'DEF', role: 'LB', label: 'LB', x: 16, y: 72 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 39, y: 76 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 61, y: 76 },
      { slotId: 'rb', position: 'DEF', role: 'RB', label: 'RB', x: 84, y: 72 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 24, y: 49 },
      { slotId: 'cdm', position: 'MID', role: 'CDM', label: 'CDM', x: 50, y: 56 },
      { slotId: 'cm2', position: 'MID', role: 'CM', label: 'CM', x: 76, y: 49 },
      { slotId: 'lw', position: 'FWD', role: 'LW', label: 'LW', x: 18, y: 24 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 16 },
      { slotId: 'rw', position: 'FWD', role: 'RW', label: 'RW', x: 82, y: 24 },
    ],
    7: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 89 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 30, y: 70 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 70, y: 70 },
      { slotId: 'cm1', position: 'MID', role: 'CDM', label: 'CDM', x: 26, y: 46 },
      { slotId: 'cm2', position: 'MID', role: 'CM', label: 'CM', x: 74, y: 46 },
      { slotId: 'lw', position: 'FWD', role: 'LW', label: 'LW', x: 30, y: 20 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 70, y: 20 },
    ],
    5: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 88 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 67 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 25, y: 44 },
      { slotId: 'cm2', position: 'MID', role: 'CAM', label: 'CAM', x: 75, y: 44 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 18 },
    ],
  },
  '4-3-3-A': {
    11: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 90 },
      { slotId: 'lb', position: 'DEF', role: 'LB', label: 'LB', x: 16, y: 73 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 39, y: 76 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 61, y: 76 },
      { slotId: 'rb', position: 'DEF', role: 'RB', label: 'RB', x: 84, y: 73 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 28, y: 54 },
      { slotId: 'cm2', position: 'MID', role: 'CM', label: 'CM', x: 72, y: 54 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 38 },
      { slotId: 'lw', position: 'FWD', role: 'LW', label: 'LW', x: 18, y: 24 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 16 },
      { slotId: 'rw', position: 'FWD', role: 'RW', label: 'RW', x: 82, y: 24 },
    ],
    7: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 89 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 30, y: 71 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 70, y: 71 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 47 },
      { slotId: 'lw', position: 'FWD', role: 'LW', label: 'LW', x: 20, y: 28 },
      { slotId: 'rw', position: 'FWD', role: 'RW', label: 'RW', x: 80, y: 28 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 16 },
    ],
    5: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 88 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 69 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 45 },
      { slotId: 'lw', position: 'FWD', role: 'LW', label: 'LW', x: 22, y: 24 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 78, y: 24 },
    ],
  },
  '4-2-3-1': {
    11: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 90 },
      { slotId: 'lb', position: 'DEF', role: 'LB', label: 'LB', x: 16, y: 73 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 39, y: 76 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 61, y: 76 },
      { slotId: 'rb', position: 'DEF', role: 'RB', label: 'RB', x: 84, y: 73 },
      { slotId: 'cdm1', position: 'MID', role: 'CDM', label: 'CDM', x: 36, y: 56 },
      { slotId: 'cdm2', position: 'MID', role: 'CDM', label: 'CDM', x: 64, y: 56 },
      { slotId: 'lam', position: 'FWD', role: 'LW', label: 'LW', x: 20, y: 36 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 36 },
      { slotId: 'ram', position: 'FWD', role: 'RW', label: 'RW', x: 80, y: 36 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 16 },
    ],
    7: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 89 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 30, y: 71 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 70, y: 71 },
      { slotId: 'cdm1', position: 'MID', role: 'CDM', label: 'CDM', x: 34, y: 52 },
      { slotId: 'cdm2', position: 'MID', role: 'CDM', label: 'CDM', x: 66, y: 52 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 34 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 16 },
    ],
    5: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 88 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 69 },
      { slotId: 'cdm', position: 'MID', role: 'CDM', label: 'CDM', x: 50, y: 51 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 34 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 16 },
    ],
  },
  '4-1-2-1-2': {
    11: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 90 },
      { slotId: 'lb', position: 'DEF', role: 'LB', label: 'LB', x: 16, y: 73 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 39, y: 76 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 61, y: 76 },
      { slotId: 'rb', position: 'DEF', role: 'RB', label: 'RB', x: 84, y: 73 },
      { slotId: 'cdm', position: 'MID', role: 'CDM', label: 'CDM', x: 50, y: 60 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 28, y: 47 },
      { slotId: 'cm2', position: 'MID', role: 'CM', label: 'CM', x: 72, y: 47 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 34 },
      { slotId: 'st1', position: 'FWD', role: 'ST', label: 'ST', x: 35, y: 18 },
      { slotId: 'st2', position: 'FWD', role: 'ST', label: 'ST', x: 65, y: 18 },
    ],
    7: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 89 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 72 },
      { slotId: 'cdm', position: 'MID', role: 'CDM', label: 'CDM', x: 50, y: 57 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 25, y: 45 },
      { slotId: 'cm2', position: 'MID', role: 'CM', label: 'CM', x: 75, y: 45 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 32 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 16 },
    ],
    5: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 88 },
      { slotId: 'cdm', position: 'MID', role: 'CDM', label: 'CDM', x: 50, y: 66 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 26, y: 45 },
      { slotId: 'cm2', position: 'MID', role: 'CM', label: 'CM', x: 74, y: 45 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 19 },
    ],
  },
  '4-4-2': {
    11: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 90 },
      { slotId: 'lb', position: 'DEF', role: 'LB', label: 'LB', x: 16, y: 73 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 39, y: 76 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 61, y: 76 },
      { slotId: 'rb', position: 'DEF', role: 'RB', label: 'RB', x: 84, y: 73 },
      { slotId: 'lm', position: 'FWD', role: 'LW', label: 'LW', x: 16, y: 47 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 39, y: 51 },
      { slotId: 'cm2', position: 'MID', role: 'CDM', label: 'CDM', x: 61, y: 51 },
      { slotId: 'rm', position: 'FWD', role: 'RW', label: 'RW', x: 84, y: 47 },
      { slotId: 'st1', position: 'FWD', role: 'ST', label: 'ST', x: 36, y: 20 },
      { slotId: 'st2', position: 'FWD', role: 'ST', label: 'ST', x: 64, y: 20 },
    ],
    7: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 89 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 30, y: 70 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 70, y: 70 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 30, y: 46 },
      { slotId: 'cm2', position: 'MID', role: 'CDM', label: 'CDM', x: 70, y: 46 },
      { slotId: 'st1', position: 'FWD', role: 'ST', label: 'ST', x: 34, y: 20 },
      { slotId: 'st2', position: 'FWD', role: 'ST', label: 'ST', x: 66, y: 20 },
    ],
    5: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 88 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 66 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 50, y: 44 },
      { slotId: 'st1', position: 'FWD', role: 'LW', label: 'LW', x: 30, y: 20 },
      { slotId: 'st2', position: 'FWD', role: 'ST', label: 'ST', x: 70, y: 20 },
    ],
  },
  '4-4-1-1': {
    11: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 90 },
      { slotId: 'lb', position: 'DEF', role: 'LB', label: 'LB', x: 16, y: 73 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 39, y: 76 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 61, y: 76 },
      { slotId: 'rb', position: 'DEF', role: 'RB', label: 'RB', x: 84, y: 73 },
      { slotId: 'lm', position: 'FWD', role: 'LW', label: 'LW', x: 16, y: 48 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 39, y: 52 },
      { slotId: 'cm2', position: 'MID', role: 'CDM', label: 'CDM', x: 61, y: 52 },
      { slotId: 'rm', position: 'FWD', role: 'RW', label: 'RW', x: 84, y: 48 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 31 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 15 },
    ],
    7: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 89 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 30, y: 71 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 70, y: 71 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 28, y: 49 },
      { slotId: 'cm2', position: 'MID', role: 'CDM', label: 'CDM', x: 72, y: 49 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 32 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 16 },
    ],
    5: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 88 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 69 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 30, y: 48 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 70, y: 41 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 18 },
    ],
  },
  '4-2-2-2': {
    11: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 90 },
      { slotId: 'lb', position: 'DEF', role: 'LB', label: 'LB', x: 16, y: 73 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 39, y: 76 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 61, y: 76 },
      { slotId: 'rb', position: 'DEF', role: 'RB', label: 'RB', x: 84, y: 73 },
      { slotId: 'cdm1', position: 'MID', role: 'CDM', label: 'CDM', x: 35, y: 56 },
      { slotId: 'cdm2', position: 'MID', role: 'CDM', label: 'CDM', x: 65, y: 56 },
      { slotId: 'cam1', position: 'MID', role: 'CAM', label: 'CAM', x: 24, y: 37 },
      { slotId: 'cam2', position: 'MID', role: 'CAM', label: 'CAM', x: 76, y: 37 },
      { slotId: 'st1', position: 'FWD', role: 'ST', label: 'ST', x: 36, y: 18 },
      { slotId: 'st2', position: 'FWD', role: 'ST', label: 'ST', x: 64, y: 18 },
    ],
    7: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 89 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 30, y: 72 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 70, y: 72 },
      { slotId: 'cdm1', position: 'MID', role: 'CDM', label: 'CDM', x: 32, y: 51 },
      { slotId: 'cam1', position: 'MID', role: 'CAM', label: 'CAM', x: 68, y: 40 },
      { slotId: 'st1', position: 'FWD', role: 'ST', label: 'ST', x: 34, y: 19 },
      { slotId: 'st2', position: 'FWD', role: 'ST', label: 'ST', x: 66, y: 19 },
    ],
    5: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 88 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 69 },
      { slotId: 'cam1', position: 'MID', role: 'CAM', label: 'CAM', x: 26, y: 43 },
      { slotId: 'cam2', position: 'MID', role: 'CAM', label: 'CAM', x: 74, y: 43 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 18 },
    ],
  },
  '3-5-2': {
    11: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 90 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 26, y: 74 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 77 },
      { slotId: 'cb3', position: 'DEF', role: 'CB', label: 'CB', x: 74, y: 74 },
      { slotId: 'lwb', position: 'DEF', role: 'LB', label: 'LB', x: 14, y: 49 },
      { slotId: 'cm1', position: 'MID', role: 'CDM', label: 'CDM', x: 34, y: 52 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 38 },
      { slotId: 'cm2', position: 'MID', role: 'CM', label: 'CM', x: 66, y: 52 },
      { slotId: 'rwb', position: 'DEF', role: 'RB', label: 'RB', x: 86, y: 49 },
      { slotId: 'st1', position: 'FWD', role: 'ST', label: 'ST', x: 36, y: 19 },
      { slotId: 'st2', position: 'FWD', role: 'ST', label: 'ST', x: 64, y: 19 },
    ],
    7: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 89 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 71 },
      { slotId: 'lm', position: 'FWD', role: 'LW', label: 'LW', x: 20, y: 48 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 42 },
      { slotId: 'rm', position: 'FWD', role: 'RW', label: 'RW', x: 80, y: 48 },
      { slotId: 'st1', position: 'FWD', role: 'ST', label: 'ST', x: 34, y: 19 },
      { slotId: 'st2', position: 'FWD', role: 'ST', label: 'ST', x: 66, y: 19 },
    ],
    5: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 88 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 28, y: 66 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 72, y: 66 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 43 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 18 },
    ],
  },
  '3-4-2-1': {
    11: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 90 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 26, y: 75 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 78 },
      { slotId: 'cb3', position: 'DEF', role: 'CB', label: 'CB', x: 74, y: 75 },
      { slotId: 'lwb', position: 'DEF', role: 'LB', label: 'LB', x: 14, y: 50 },
      { slotId: 'cm1', position: 'MID', role: 'CDM', label: 'CDM', x: 37, y: 53 },
      { slotId: 'cm2', position: 'MID', role: 'CM', label: 'CM', x: 63, y: 53 },
      { slotId: 'rwb', position: 'DEF', role: 'RB', label: 'RB', x: 86, y: 50 },
      { slotId: 'lw', position: 'FWD', role: 'LW', label: 'LW', x: 30, y: 31 },
      { slotId: 'rw', position: 'FWD', role: 'RW', label: 'RW', x: 70, y: 31 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 15 },
    ],
    7: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 89 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 30, y: 72 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 70, y: 72 },
      { slotId: 'cm1', position: 'MID', role: 'CM', label: 'CM', x: 50, y: 53 },
      { slotId: 'lw', position: 'FWD', role: 'LW', label: 'LW', x: 24, y: 31 },
      { slotId: 'rw', position: 'FWD', role: 'RW', label: 'RW', x: 76, y: 31 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 15 },
    ],
    5: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 88 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 69 },
      { slotId: 'lw', position: 'FWD', role: 'LW', label: 'LW', x: 22, y: 40 },
      { slotId: 'rw', position: 'FWD', role: 'RW', label: 'RW', x: 78, y: 40 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 18 },
    ],
  },
  '5-2-1-2': {
    11: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 90 },
      { slotId: 'lwb', position: 'DEF', role: 'LB', label: 'LB', x: 13, y: 68 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 30, y: 75 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 78 },
      { slotId: 'cb3', position: 'DEF', role: 'CB', label: 'CB', x: 70, y: 75 },
      { slotId: 'rwb', position: 'DEF', role: 'RB', label: 'RB', x: 87, y: 68 },
      { slotId: 'cm1', position: 'MID', role: 'CDM', label: 'CDM', x: 35, y: 52 },
      { slotId: 'cm2', position: 'MID', role: 'CM', label: 'CM', x: 65, y: 52 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 36 },
      { slotId: 'st1', position: 'FWD', role: 'ST', label: 'ST', x: 35, y: 18 },
      { slotId: 'st2', position: 'FWD', role: 'ST', label: 'ST', x: 65, y: 18 },
    ],
    7: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 89 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 24, y: 72 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 50, y: 75 },
      { slotId: 'cb3', position: 'DEF', role: 'CB', label: 'CB', x: 76, y: 72 },
      { slotId: 'cam', position: 'MID', role: 'CAM', label: 'CAM', x: 50, y: 45 },
      { slotId: 'st1', position: 'FWD', role: 'ST', label: 'ST', x: 34, y: 20 },
      { slotId: 'st2', position: 'FWD', role: 'ST', label: 'ST', x: 66, y: 20 },
    ],
    5: [
      { slotId: 'gk', position: 'GK', role: 'GK', label: 'GK', x: 50, y: 88 },
      { slotId: 'cb1', position: 'DEF', role: 'CB', label: 'CB', x: 28, y: 69 },
      { slotId: 'cb2', position: 'DEF', role: 'CB', label: 'CB', x: 72, y: 69 },
      { slotId: 'cdm', position: 'MID', role: 'CDM', label: 'CDM', x: 50, y: 48 },
      { slotId: 'st', position: 'FWD', role: 'ST', label: 'ST', x: 50, y: 19 },
    ],
  },
};
