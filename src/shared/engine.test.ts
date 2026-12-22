import assert from 'node:assert/strict';
import { GameEngine } from './GameEngine.ts';
import { BUILT_IN_PLAYERS, BUILT_IN_CHALLENGES, filterPlayersForChallenge } from './playersData.ts';
import { BUILT_IN_MANAGERS } from './managersData.ts';
import { isSmartNameMatch, normalizeText } from './normalizer.ts';
import {
  ALL_DEPTHS,
  ALL_FORMATIONS,
  ALL_TACTICS,
  FORMATION_SLOTS,
  type DefensiveDepth,
  type ExactRole,
  type TacticId,
} from './types.ts';

const TOP5_LEAGUES = new Set(['Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1']);

function runTests() {
  console.log('--- Running Champions Draft Engine Tests ---');

  // 1. Verify no duplicate player IDs/names, ALL players strictly in Top 5 Leagues, and rich role coverage
  const idSet = new Set<string>();
  const arNameSet = new Set<string>();
  const roleCounts: Record<ExactRole, number> = {
    GK: 0, CB: 0, LB: 0, RB: 0, CDM: 0, CM: 0, CAM: 0, LW: 0, RW: 0, ST: 0,
  };
  const leagueCounts = new Map<string, number>();

  for (const p of BUILT_IN_PLAYERS) {
    assert.ok(!idSet.has(p.id), `Duplicate player id found: ${p.id}`);
    idSet.add(p.id);
    const normAr = normalizeText(p.nameAr);
    assert.ok(!arNameSet.has(normAr), `Duplicate Arabic name found: ${p.nameAr} (id=${p.id})`);
    arNameSet.add(normAr);
    assert.ok(
      TOP5_LEAGUES.has(p.league),
      `Non-Top-5 league player found: ${p.nameAr} (${p.league})`
    );
    roleCounts[p.roleLabel] += 1;
    leagueCounts.set(p.league, (leagueCounts.get(p.league) ?? 0) + 1);
  }

  for (const [role, count] of Object.entries(roleCounts)) {
    assert.ok(count >= 12, `Role ${role} should have >=12 players for 11v11 drafts, got ${count}`);
  }
  for (const league of TOP5_LEAGUES) {
    const count = leagueCounts.get(league) ?? 0;
    assert.ok(count >= 25, `League ${league} should have >=25 players, got ${count}`);
  }
  console.log(
    `[PASS] Zero duplicate IDs/names across ${BUILT_IN_PLAYERS.length} players (100% Top 5 Leagues).`,
    Object.fromEntries([...TOP5_LEAGUES].map((l) => [l, leagueCounts.get(l) ?? 0]))
  );
  console.log('[PASS] Exact role coverage:', roleCounts);

  // 2. Verify smart normalizer rules
  assert.ok(isSmartNameMatch('أليسون', 'اليسون'), 'Hamza normalization failed');
  assert.ok(isSmartNameMatch('إنييستا', 'انييستا'), 'Alef kasra normalization failed');
  assert.ok(isSmartNameMatch('بنزيما', 'بنزيمة'), 'Taa marbuta normalization failed');
  assert.ok(isSmartNameMatch('بيلينجهام', 'بيلينغهام'), 'Typo tolerance >=7 failed');
  assert.ok(!isSmartNameMatch('كين', 'صلاح'), 'Short names must not collide');
  assert.ok(!isSmartNameMatch('ميسي', 'بيدري'), 'Distinct short names must not collide');
  assert.ok(isSmartNameMatch('messi', 'Messi'), 'Case-insensitive English failed');
  console.log('[PASS] Arabic & English normalizer and typo safety checks.');

  // 3. Verify strict exact-role matching across full 11v11 draft
  for (const challengeId of ['world_legends_11', 'europe_stars_11']) {
    const eng11 = new GameEngine({
      mode: 'LOCAL',
      p1Name: 'أحمد',
      p2Name: 'عمر',
      challengeId,
      turnSeconds: 30,
    });
    assert.ok(eng11.startFromBrief().ok);
    assert.equal(eng11.getState().phase, 'PLAYING');

    let guard = 0;
    while (eng11.getState().phase === 'PLAYING' && guard++ < 40) {
      const st = eng11.getState();
      const choice = st.currentChoice!;
      assert.equal(choice.options.length, 4, `Expected 4 options for ${choice.targetSlot.role} in ${challengeId}`);
      for (const opt of choice.options) {
        assert.equal(
          opt.roleLabel,
          choice.targetSlot.role,
          `Exact role mismatch in ${challengeId}: slot ${choice.targetSlot.role} received ${opt.nameAr} (${opt.roleLabel})`
        );
      }
      assert.ok(eng11.pickPlayer(st.currentTurn, choice.options[0].id).ok);
    }
    assert.equal(eng11.getState().phase, 'MANAGER_DRAFT');
    assert.equal(eng11.getState().draftedPlayerIds.length, 22);
    assert.equal(new Set(eng11.getState().draftedPlayerIds).size, 22);
  }
  const europeChallenge = BUILT_IN_CHALLENGES.find((c) => c.id === 'europe_stars_11')!;
  const europePool = filterPlayersForChallenge(BUILT_IN_PLAYERS, europeChallenge);
  assert.ok(europePool.length >= 200, 'europe_stars_11 should have a rich modern-only pool');
  assert.equal(
    europePool.filter((p) => p.era !== 'MODERN').length,
    0,
    'europe_stars_11 must strictly include current (MODERN) players only'
  );
  console.log('[PASS] Full 11v11 exact-role matching & modern-only europe_stars_11 pool.');

  // 4. Verify LOCAL state machine + chemistry (out-of-position=0 diamonds, pre-match manager only) + 2-half flow
  const localEngine = new GameEngine({
    mode: 'LOCAL',
    p1Name: 'سيف',
    p2Name: 'كريم',
    challengeId: 'blitz_5',
    turnSeconds: 25,
  });
  assert.equal(localEngine.getState().phase, 'PRE_ROUND_BRIEF');
  assert.ok(localEngine.startFromBrief().ok);
  assert.equal(localEngine.getState().phase, 'PLAYING');
  assert.equal(localEngine.passTurn('p2').ok, false, 'Out-of-turn action must be rejected');

  let g = 0;
  while (localEngine.getState().phase === 'PLAYING' && g++ < 30) {
    const st = localEngine.getState();
    assert.ok(localEngine.pickPlayer(st.currentTurn, st.currentChoice!.options[0].id).ok);
  }
  assert.equal(localEngine.getState().phase, 'MANAGER_DRAFT');
  assert.equal(localEngine.getState().managerTurn, 'p1');
  assert.equal(localEngine.getState().timeRemaining, 25);

  // Verify 4-manager draft draw & pick validation inside MANAGER_DRAFT
  const p1MgrOpts = localEngine.getState().players.p1.managerOptions;
  const p2MgrOpts = localEngine.getState().players.p2.managerOptions;
  assert.equal(p1MgrOpts.length, 4, 'p1 must receive exactly 4 manager options');
  assert.equal(new Set(p1MgrOpts).size, 4, 'p1 manager options must be unique');
  assert.equal(p2MgrOpts.length, 4, 'p2 must receive exactly 4 manager options');
  assert.equal(new Set(p2MgrOpts).size, 4, 'p2 manager options must be unique');

  const outsideMgr = BUILT_IN_MANAGERS.find((m) => !p1MgrOpts.includes(m.id));
  if (outsideMgr) {
    assert.equal(
      localEngine.pickManager('p1', outsideMgr.id).ok,
      false,
      'Manager outside drawn 4 options must be rejected'
    );
  }
  assert.equal(localEngine.pickManager('p2', p2MgrOpts[0]).ok, false, 'Out-of-turn manager pick must be rejected');

  const chosenMgrId = p1MgrOpts[0];
  assert.ok(localEngine.pickManager('p1', chosenMgrId).ok);
  assert.equal(localEngine.getState().phase, 'PASS_DEVICE');
  assert.ok(localEngine.confirmPassDevice().ok);
  assert.equal(localEngine.getState().phase, 'MANAGER_DRAFT');
  assert.equal(localEngine.getState().managerTurn, 'p2');
  assert.ok(localEngine.pickManager('p2', p2MgrOpts[0]).ok);

  // Now both managers are locked and we enter LINEUP_SETUP
  assert.equal(localEngine.getState().phase, 'LINEUP_SETUP');
  assert.equal(localEngine.getState().timeRemaining, 60);
  assert.equal(
    localEngine.setManager('p1', p1MgrOpts[1]).ok,
    false,
    'Manager must be locked during LINEUP_SETUP'
  );

  const mgr = BUILT_IN_MANAGERS.find((m) => m.id === chosenMgrId)!;
  const p1Stats = localEngine.getState().players.p1.stats;
  assert.equal(
    p1Stats.totalPower,
    p1Stats.baseSumRatings + p1Stats.chemistryBoostTotal,
    'totalPower must equal baseSumRatings + chemistryBoostTotal'
  );
  assert.ok(mgr.league && mgr.nation, 'Manager must define league and nation');

  // Swap GK with ST -> penalty > 0 AND BOTH swapped players get 0 chemistry diamonds
  const p1GkSlot = localEngine.getState().players.p1.picks.find((p) => p.slotRole === 'GK')!.slotId;
  const p1StSlot = localEngine.getState().players.p1.picks.find((p) => p.slotRole === 'ST')!.slotId;
  assert.ok(localEngine.swapLineupSlots('p1', p1GkSlot, p1StSlot).ok);
  const afterSwap = localEngine.getState().players.p1;
  assert.ok(afterSwap.stats.positionPenaltyTotal > 0, 'Out-of-position swap must apply penalty');
  assert.equal(
    afterSwap.picks.find((p) => p.slotId === p1GkSlot)!.chemistryPoints,
    0,
    'Out-of-position player must receive 0 chemistry diamonds'
  );
  assert.equal(
    afterSwap.picks.find((p) => p.slotId === p1StSlot)!.chemistryPoints,
    0,
    'Out-of-position player must receive 0 chemistry diamonds'
  );

  // Swap back -> penalty clears
  assert.ok(localEngine.swapLineupSlots('p1', p1GkSlot, p1StSlot).ok);
  assert.equal(localEngine.getState().players.p1.stats.positionPenaltyTotal, 0);

  // Switch formation & tactic during LINEUP_SETUP
  assert.ok(localEngine.changeLineupFormation('p1', '3-5-2').ok);
  assert.equal(localEngine.getState().players.p1.picks.length, 5);
  assert.ok(localEngine.changeLineupTactic('p1', 'LOW_BLOCK').ok);
  assert.equal(localEngine.getState().players.p1.secretSetup?.tactic, 'LOW_BLOCK');

  // Confirm p1 -> PASS_DEVICE -> confirm p2 -> SIMULATING_H1
  assert.ok(localEngine.confirmLineup('p1').ok);
  assert.equal(localEngine.getState().phase, 'PASS_DEVICE');
  assert.ok(localEngine.confirmPassDevice().ok);
  assert.equal(localEngine.getState().phase, 'LINEUP_SETUP');
  assert.equal(localEngine.getState().lineupTurn, 'p2');
  assert.ok(localEngine.confirmLineup('p2').ok);
  assert.equal(localEngine.getState().phase, 'SIMULATING_H1');
  assert.equal(localEngine.getState().simulation?.halfCompleted, 1);

  // Enter halftime -> manager MUST be locked; tactics still editable
  localEngine.enterHalftime();
  assert.equal(localEngine.getState().phase, 'HALFTIME_ADJUST');
  assert.equal(
    localEngine.setManager('p1', p1MgrOpts[1]).ok,
    false,
    'Changing manager must be blocked at halftime'
  );
  assert.ok(localEngine.changeLineupTactic('p1', 'COUNTER').ok);
  assert.ok(localEngine.confirmHalftime('p1').ok);
  assert.equal(localEngine.getState().phase, 'PASS_DEVICE');
  assert.ok(localEngine.confirmPassDevice().ok);
  assert.equal(localEngine.getState().phase, 'HALFTIME_ADJUST');
  assert.equal(localEngine.getState().lineupTurn, 'p2');
  assert.ok(localEngine.confirmHalftime('p2').ok);
  assert.equal(localEngine.getState().phase, 'SIMULATING_H2');
  assert.equal(localEngine.getState().simulation?.halfCompleted, 2);

  localEngine.finishSimulation();
  assert.equal(localEngine.getState().phase, 'MATCH_FINISHED');
  console.log('[PASS] LOCAL chemistry, pre-match manager lock, LINEUP_SETUP, SIMULATING_H1 -> HALFTIME_ADJUST -> SIMULATING_H2 flow.');

  // 5. Verify ONLINE flow, sanitization (strips internal), timeouts & xG/rating integrity
  const online = new GameEngine({
    mode: 'ONLINE',
    p1Name: 'يوسف',
    challengeId: 'blitz_5',
    roomCode: '123456',
    turnSeconds: 20,
  });
  assert.equal(online.getState().phase, 'WAITING_FOR_OPPONENT');
  assert.ok(online.joinOnlineOpponent('طارق').ok);
  assert.ok(online.startFromBrief().ok);
  assert.equal(online.getState().phase, 'PLAYING');

  let guard2 = 0;
  while (online.getState().phase === 'PLAYING' && guard2++ < 40) {
    const st = online.getState();
    assert.ok(online.pickPlayer(st.currentTurn, st.currentChoice!.options[0].id).ok);
  }
  assert.equal(online.getState().phase, 'MANAGER_DRAFT');
  assert.ok(online.pickManager('p1', online.getState().players.p1.managerOptions[0]).ok);
  assert.equal(online.getState().phase, 'MANAGER_DRAFT', 'ONLINE must wait for p2 manager pick');
  for (let s = 0; s < 35; s++) {
    online.tickSecond();
    if (online.getState().phase === 'LINEUP_SETUP') break;
  }
  assert.equal(online.getState().phase, 'LINEUP_SETUP', 'ONLINE manager draft timeout must auto-pick and enter LINEUP_SETUP');

  // Timeout 60s -> SIMULATING_H1
  assert.ok(online.confirmLineup('p1').ok);
  for (let s = 0; s < 60; s++) {
    online.tickSecond();
    if (online.getState().phase === 'SIMULATING_H1') break;
  }
  assert.equal(online.getState().phase, 'SIMULATING_H1');

  // Sanitized state must strip internal simulation scratchpad
  const sanSim = online.sanitizeForPlayer('p1');
  assert.equal((sanSim.simulation as { internal?: unknown } | null)?.internal, undefined);

  // Enter halftime (60s) and expire clock -> SIMULATING_H2
  online.enterHalftime();
  assert.equal(online.getState().phase, 'HALFTIME_ADJUST');
  assert.equal(online.getState().timeRemaining, 60, 'Halftime adjustment must last 60 seconds');
  for (let s = 0; s < 60; s++) {
    online.tickSecond();
    if (online.getState().phase === 'SIMULATING_H2') break;
  }
  assert.equal(online.getState().phase, 'SIMULATING_H2');

  const sim = online.getState().simulation!;
  assert.equal(sim.playerRatings.length, 10, 'All 10 players in 5v5 must have match ratings');
  const lastEvent = sim.events[sim.events.length - 1];
  assert.deepEqual(lastEvent.scoreAfter, sim.finalScore, 'finalScore must match last event scoreAfter');
  assert.ok(Math.abs(lastEvent.xgAfter.p1 - sim.xg.p1) < 0.05, 'xG p1 must match last event xgAfter');
  assert.ok(Math.abs(lastEvent.xgAfter.p2 - sim.xg.p2) < 0.05, 'xG p2 must match last event xgAfter');
  online.finishSimulation();
  assert.equal(online.getState().phase, 'MATCH_FINISHED');
  console.log('[PASS] ONLINE 2-half timeouts, internal stripping, xG/rating/score integrity.');

  // 6. Verify SOLO_AI auto-selects manager & confirms lineup/halftime
  const solo = new GameEngine({
    mode: 'SOLO_AI',
    p1Name: 'كابتن',
    challengeId: 'blitz_5',
  });
  assert.ok(solo.startFromBrief().ok);
  assert.equal(solo.getState().phase, 'PLAYING');
  let g3 = 0;
  while (solo.getState().phase === 'PLAYING' && g3++ < 30) {
    const st = solo.getState();
    assert.ok(solo.pickPlayer(st.currentTurn, st.currentChoice!.options[0].id).ok);
  }
  assert.equal(solo.getState().phase, 'MANAGER_DRAFT');
  assert.ok(solo.getState().players.p2.managerId !== null, 'AI must auto-pick a manager maximizing chemistry');
  assert.ok(solo.pickManager('p1', solo.getState().players.p1.managerOptions[0]).ok);
  assert.equal(solo.getState().phase, 'LINEUP_SETUP');
  assert.equal(solo.getState().players.p2.lineupConfirmed, true);
  assert.ok(solo.confirmLineup('p1').ok);
  assert.equal(solo.getState().phase, 'SIMULATING_H1');
  solo.enterHalftime();
  assert.equal(solo.getState().players.p2.halftimeConfirmed, true);
  assert.ok(solo.confirmHalftime('p1').ok);
  assert.equal(solo.getState().phase, 'SIMULATING_H2');
  console.log('[PASS] SOLO_AI auto-manager, lineup, and halftime adjustment.');

  // 7. Verify ALL 10 formations across 11/7/5, ALL 8 tactics, and ALL 4 defensive depths
  assert.equal(ALL_FORMATIONS.length, 10, 'Expected 10 formations');
  assert.equal(ALL_TACTICS.length, 8, 'Expected 8 playing styles');
  assert.equal(ALL_DEPTHS.length, 4, 'Expected 4 defensive line depths');
  for (const fm of ALL_FORMATIONS) {
    for (const sz of [11, 7, 5] as const) {
      const slots = FORMATION_SLOTS[fm][sz];
      assert.equal(slots.length, sz, `Formation ${fm} size ${sz} must have exactly ${sz} slots`);
      assert.ok(slots.some((s) => s.role === 'GK'), `Formation ${fm} size ${sz} must include GK`);
      assert.equal(new Set(slots.map((s) => s.slotId)).size, sz, `Formation ${fm} size ${sz} slotIds must be unique`);
    }
  }

  const tacticsEngine = new GameEngine({
    mode: 'LOCAL',
    p1Name: 'طارق',
    p2Name: 'ماجد',
    challengeId: 'world_legends_11',
  });
  assert.ok(tacticsEngine.startFromBrief().ok);
  assert.equal(tacticsEngine.getState().phase, 'PLAYING');

  let g4 = 0;
  while (tacticsEngine.getState().phase === 'PLAYING' && g4++ < 40) {
    const st = tacticsEngine.getState();
    assert.ok(tacticsEngine.pickPlayer(st.currentTurn, st.currentChoice!.options[0].id).ok);
  }
  assert.equal(tacticsEngine.getState().phase, 'MANAGER_DRAFT');
  assert.ok(tacticsEngine.pickManager('p1', tacticsEngine.getState().players.p1.managerOptions[0]).ok);
  assert.ok(tacticsEngine.confirmPassDevice().ok);
  assert.ok(tacticsEngine.pickManager('p2', tacticsEngine.getState().players.p2.managerOptions[0]).ok);
  assert.equal(tacticsEngine.getState().phase, 'LINEUP_SETUP');

  // Every tactic & depth accepted during LINEUP_SETUP
  for (const t of ALL_TACTICS) {
    assert.ok(tacticsEngine.changeLineupTactic('p1', t).ok, `Tactic ${t} should be accepted`);
  }
  for (const d of ALL_DEPTHS) {
    assert.ok(tacticsEngine.changeLineupDepth('p1', d).ok, `Depth ${d} should be accepted`);
  }
  assert.equal(tacticsEngine.changeLineupDepth('p1', 'INVALID' as DefensiveDepth).ok, false);
  assert.ok(tacticsEngine.changeLineupTactic('p1', 'GEGENPRESS').ok);
  assert.ok(tacticsEngine.changeLineupDepth('p1', 'AGGRESSIVE').ok);
  assert.ok(tacticsEngine.changeLineupFormation('p1', '4-1-2-1-2').ok);
  assert.equal(tacticsEngine.getState().players.p1.picks.length, 11);

  assert.ok(tacticsEngine.confirmLineup('p1').ok);
  assert.ok(tacticsEngine.confirmPassDevice().ok);
  assert.ok(tacticsEngine.confirmLineup('p2').ok);
  assert.equal(tacticsEngine.getState().phase, 'SIMULATING_H1');
  tacticsEngine.enterHalftime();
  assert.ok(tacticsEngine.confirmHalftime('p1').ok);
  assert.ok(tacticsEngine.confirmPassDevice().ok);
  assert.ok(tacticsEngine.confirmHalftime('p2').ok);
  tacticsEngine.finishSimulation();
  const tSim = tacticsEngine.getState().simulation!;
  assert.equal(tSim.playerRatings.length, 22, 'All 22 players must have match ratings');
  assert.ok(tSim.xg.p1 >= 0 && tSim.xg.p2 >= 0, 'xG values must be valid');
  assert.ok(Number.isInteger(tSim.finalScore.p1) && Number.isInteger(tSim.finalScore.p2));
  console.log('[PASS] All 10 formations (11/7/5), 8 playing styles, 4 depths, and 11v11 simulation verified.');

  console.log('ALL TESTS PASSED!');
}

runTests();
