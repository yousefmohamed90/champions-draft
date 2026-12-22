import React, { useState } from 'react';
import { Clock, Search, SkipForward } from 'lucide-react';
import { BUILT_IN_MANAGERS } from '../shared/managersData.ts';
import {
  CHEMISTRY_THRESHOLDS,
  ROLE_LABEL,
  type FootballPlayer,
  type ManagerDef,
  type PlayerId,
  type SanitizedMatchState,
} from '../shared/types.ts';
import { FifaPlayerCard } from './FifaPlayerCard.tsx';
import { ManagerDraftCard } from './ManagerDraftCard.tsx';
import { PitchView } from './PitchView.tsx';

function thresholdPts(count: number, t: [number, number, number]): 0 | 1 | 2 | 3 {
  if (count >= t[2]) return 3;
  if (count >= t[1]) return 2;
  if (count >= t[0]) return 1;
  return 0;
}

function previewManagerChem(
  picks: SanitizedMatchState['players']['p1']['picks'],
  squadSize: 5 | 7 | 11,
  mgr: ManagerDef | null
): number {
  const th = CHEMISTRY_THRESHOLDS[squadSize];
  const clubs = new Map<string, number>();
  const nations = new Map<string, number>();
  const leagues = new Map<string, number>();
  for (const pk of picks) {
    if (pk.positionPenalty > 0) continue;
    clubs.set(pk.player.club, (clubs.get(pk.player.club) ?? 0) + 1);
    nations.set(pk.player.nation, (nations.get(pk.player.nation) ?? 0) + 1);
    leagues.set(pk.player.league, (leagues.get(pk.player.league) ?? 0) + 1);
  }
  if (mgr) {
    nations.set(mgr.nation, (nations.get(mgr.nation) ?? 0) + 1);
    leagues.set(mgr.league, (leagues.get(mgr.league) ?? 0) + 1);
  }
  let total = 0;
  for (const pk of picks) {
    if (pk.positionPenalty > 0) continue;
    total += Math.min(
      3,
      thresholdPts(clubs.get(pk.player.club) ?? 0, th.club) +
        thresholdPts(nations.get(pk.player.nation) ?? 0, th.nation) +
        thresholdPts(leagues.get(pk.player.league) ?? 0, th.league)
    );
  }
  return total;
}

interface GameBoardProps {
  state: SanitizedMatchState;
  viewerId: PlayerId;
  onPickPlayer: (playerId: string) => void;
  onPickManager: (managerId: string) => void;
  onPickByName: (query: string) => void;
  onPassTurn: () => void;
  isAIThinking: boolean;
  controlsDisabled: boolean;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  state,
  viewerId,
  onPickPlayer,
  onPickManager,
  onPickByName,
  onPassTurn,
  isAIThinking,
  controlsDisabled,
}) => {
  const [nameInput, setNameInput] = useState('');

  const isManagerRound = state.phase === 'MANAGER_DRAFT';
  const viewerPlayer = state.players[viewerId];
  const oppId: PlayerId = viewerId === 'p1' ? 'p2' : 'p1';
  const oppPlayer = state.players[oppId];

  const isMyTurn = isManagerRound
    ? state.mode === 'ONLINE'
      ? !viewerPlayer.managerConfirmed
      : state.managerTurn === viewerId
    : state.currentTurn === viewerId;

  const activeCanAct = isMyTurn && !controlsDisabled && !isAIThinking;

  const t = state.timeRemaining;
  const timerState =
    t <= 7 ? 'danger' : t <= 14 ? 'warning' : isMyTurn ? 'mine' : 'opponent';

  const timerClass =
    timerState === 'danger'
      ? 'border-red-400 bg-red-50 text-red-700'
      : timerState === 'warning'
        ? 'border-amber-400 bg-amber-50 text-amber-800'
        : timerState === 'mine'
          ? 'border-[#15803D] bg-emerald-50 text-[#14532D]'
          : 'border-[#D2E0D6] bg-[#F4F8F5] text-[#4B6355]';

  const p1 = state.players.p1;
  const p2 = state.players.p2;
  const totalPowerSum = Math.max(1, p1.stats.totalPower + p2.stats.totalPower);
  const p1Share =
    p1.stats.totalPower === 0 && p2.stats.totalPower === 0
      ? 50
      : Math.round((p1.stats.totalPower / totalPowerSum) * 100);

  const handleQuickNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCanAct || !nameInput.trim() || isManagerRound) return;
    onPickByName(nameInput.trim());
    setNameInput('');
  };

  const targetRole = state.currentChoice?.targetSlot.role;
  const thresholds = CHEMISTRY_THRESHOLDS[state.challenge.squadSize];

  const clubCounts = new Map<string, number>();
  const nationCounts = new Map<string, number>();
  const leagueCounts = new Map<string, number>();
  for (const pk of viewerPlayer.picks) {
    if (pk.positionPenalty > 0) continue;
    clubCounts.set(pk.player.club, (clubCounts.get(pk.player.club) ?? 0) + 1);
    nationCounts.set(pk.player.nation, (nationCounts.get(pk.player.nation) ?? 0) + 1);
    leagueCounts.set(pk.player.league, (leagueCounts.get(pk.player.league) ?? 0) + 1);
  }

  const drawnManagers: ManagerDef[] = isManagerRound
    ? (viewerPlayer.managerOptions.length > 0
        ? viewerPlayer.managerOptions
            .map((id) => BUILT_IN_MANAGERS.find((m) => m.id === id))
            .filter((m): m is ManagerDef => Boolean(m))
        : BUILT_IN_MANAGERS.slice(0, 4)
      ).slice(0, 4)
    : [];

  const baseChem = isManagerRound
    ? previewManagerChem(viewerPlayer.picks, state.challenge.squadSize, null)
    : 0;

  return (
    <div className="mx-auto max-w-[1280px] px-3 sm:px-5 py-4 sm:py-6 space-y-4">
      {/* Live Scoreboard & Power Comparison */}
      <div className="rounded-2xl border border-[#D2E0D6] bg-white p-4 shadow-[0_3px_14px_rgba(15,61,35,0.06)]">
        <div dir="rtl" className="grid grid-cols-3 items-center gap-2 sm:gap-4">
          {/* P1 (Right in RTL) */}
          <div className="min-w-0 text-right">
            <div className="truncate font-display text-sm sm:text-base font-black text-[#15803D]">
              {p1.name}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#4B6355]">
              <span className="font-num font-extrabold text-[#0F2418]">{p1.stats.totalPower || '—'}</span>
              <span aria-hidden="true" className="text-[#C6D8CC]">·</span>
              <span className="font-num font-bold text-[#15803D]">
                ◆ {p1.stats.chemistryScore}/{p1.stats.maxChemistry}
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-[#C6D8CC]">·</span>
              <span className="hidden sm:inline font-num font-semibold text-[#4B6355]">
                {p1.picks.length}/{state.totalPicksPerPlayer}
              </span>
            </div>
          </div>

          {/* Center Clock & Turn Indicator */}
          <div className="flex flex-col items-center justify-center">
            <div className={`flex items-center gap-1.5 rounded-xl border-2 px-3 sm:px-4 py-1.5 ${timerClass}`}>
              <Clock className="h-4 w-4 shrink-0" />
              <span className="font-num text-lg sm:text-2xl font-black leading-none">
                {String(t).padStart(2, '0')}
              </span>
            </div>
            <div className="mt-1 text-[11px] font-bold text-[#4B6355] whitespace-nowrap">
              {isManagerRound
                ? isMyTurn
                  ? 'اختر مدربك'
                  : `في انتظار ${oppPlayer.name}`
                : isAIThinking
                  ? 'الروبوت يختار...'
                  : isMyTurn
                    ? 'دورك الآن'
                    : `دور ${state.players[state.currentTurn].name}`}
            </div>
          </div>

          {/* P2 (Left in RTL) */}
          <div className="min-w-0 text-left">
            <div className="truncate font-display text-sm sm:text-base font-black text-[#B45309]">
              {p2.name}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center justify-end gap-x-2 text-xs text-[#4B6355]">
              <span className="hidden sm:inline font-num font-semibold text-[#4B6355]">
                {p2.picks.length}/{state.totalPicksPerPlayer}
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-[#C6D8CC]">·</span>
              <span className="font-num font-bold text-[#B45309]">
                ◆ {p2.stats.chemistryScore}/{p2.stats.maxChemistry}
              </span>
              <span aria-hidden="true" className="text-[#C6D8CC]">·</span>
              <span className="font-num font-extrabold text-[#0F2418]">{p2.stats.totalPower || '—'}</span>
            </div>
          </div>
        </div>

        {/* Team Power Bar (P1 green RIGHT, P2 gold LEFT) */}
        <div dir="rtl" className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[#E3ECE6]">
          <div
            className="h-full bg-[#15803D] transition-all duration-300"
            style={{ width: `${p1Share}%` }}
          />
          <div
            className="h-full bg-[#D97706] transition-all duration-300"
            style={{ width: `${100 - p1Share}%` }}
          />
        </div>
      </div>

      {/* Main Play Area: 4 Collector Cards (Players OR Manager) + Pitch Previews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-[#D2E0D6] bg-white p-3.5 sm:p-5 shadow-[0_3px_14px_rgba(15,61,35,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#4B6355]">
                  {isManagerRound ? (
                    <span className="text-[#15803D]">الجولة الأخيرة · اختيار المدرب</span>
                  ) : (
                    <>
                      الجولة <span className="font-num text-[#0F2418]">{state.roundNumber}</span>
                      {state.currentChoice && targetRole && (
                        <>
                          {' · '}
                          <strong className="text-[#15803D]">{ROLE_LABEL[targetRole]}</strong>{' '}
                          <span className="font-num text-[#4B6355]">({targetRole})</span>
                        </>
                      )}
                    </>
                  )}
                </div>
                <h2 className="font-display mt-0.5 text-lg sm:text-xl font-black text-[#0F2418]">
                  {isManagerRound
                    ? isMyTurn
                      ? `اختر مدربك — ${viewerPlayer.name}`
                      : `في انتظار اختيار ${oppPlayer.name} لمدربه`
                    : isMyTurn
                      ? 'اختر لاعباً لتشكيلتك'
                      : isAIThinking
                        ? 'دور روبوت التكتيك...'
                        : `دور ${oppPlayer.name}`}
                </h2>
              </div>

              {!isManagerRound && activeCanAct && (
                <button
                  type="button"
                  onClick={onPassTurn}
                  className="flex h-9 items-center gap-1.5 rounded-xl border border-[#D2E0D6] bg-[#F4F8F5] px-3 text-xs font-bold text-[#0F2418] hover:bg-emerald-50 transition whitespace-nowrap"
                >
                  <SkipForward className="h-3.5 w-3.5 text-[#4B6355]" />
                  <span>تلقائي</span>
                </button>
              )}
            </div>

            {/* Same 4-card grid & animate-card-deal for BOTH Player Draft & Manager Draft */}
            {isManagerRound ? (
              <div
                key={`mgr-${viewerId}`}
                className="mt-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3 lg:gap-3.5 items-start"
              >
                {drawnManagers.map((mgr, idx) => {
                  const chemWith = previewManagerChem(
                    viewerPlayer.picks,
                    state.challenge.squadSize,
                    mgr
                  );
                  return (
                    <ManagerDraftCard
                      key={mgr.id}
                      manager={mgr}
                      chemDelta={Math.max(0, chemWith - baseChem)}
                      canPick={activeCanAct}
                      onClick={() => onPickManager(mgr.id)}
                      animationDelayMs={idx * 55}
                    />
                  );
                })}
              </div>
            ) : (
              state.currentChoice && (
                <div
                  key={`rd-${state.roundNumber}-${state.currentTurn}`}
                  className="mt-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3 lg:gap-3.5 items-start"
                >
                  {state.currentChoice.options.map((player: FootballPlayer, idx: number) => (
                    <FifaPlayerCard
                      key={player.id}
                      player={player}
                      canPick={activeCanAct}
                      onClick={() => onPickPlayer(player.id)}
                      clubCount={clubCounts.get(player.club) ?? 0}
                      nationCount={nationCounts.get(player.nation) ?? 0}
                      leagueCount={leagueCounts.get(player.league) ?? 0}
                      clubThresholds={thresholds.club}
                      nationThresholds={thresholds.nation}
                      leagueThresholds={thresholds.league}
                      animationDelayMs={idx * 45}
                    />
                  ))}
                </div>
              )
            )}

            {/* Quick Search Input (player rounds only) */}
            {!isManagerRound && (
              <form onSubmit={handleQuickNameSubmit} className="mt-4 flex gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B6355]" />
                  <input
                    type="text"
                    value={nameInput}
                    disabled={!activeCanAct}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="ابحث باسم اللاعب..."
                    className="h-10 w-full rounded-xl border border-[#C6D8CC] bg-[#F7FAF8] pr-9 pl-3 text-xs sm:text-sm text-[#0F2418] placeholder:text-[#7A9283] focus:border-[#15803D] focus:bg-white focus:outline-none disabled:opacity-50"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!activeCanAct || !nameInput.trim()}
                  className="h-10 rounded-xl bg-[#15803D] px-4 text-xs font-extrabold text-white hover:bg-[#166534] disabled:opacity-40 transition whitespace-nowrap"
                >
                  تأكيد
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Squad Pitches Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <PitchView
            title={viewerPlayer.name}
            formation={viewerPlayer.secretSetup?.formation ?? null}
            squadSize={state.challenge.squadSize}
            picks={viewerPlayer.picks}
            stats={viewerPlayer.stats}
            highlightSlotId={!isManagerRound && isMyTurn ? state.currentChoice?.targetSlot.slotId : null}
            accent={viewerId === 'p1' ? 'emerald' : 'amber'}
          />

          <PitchView
            title={oppPlayer.name}
            formation={oppPlayer.secretSetup?.hidden ? null : oppPlayer.secretSetup?.formation ?? null}
            squadSize={state.challenge.squadSize}
            picks={oppPlayer.picks}
            stats={oppPlayer.stats}
            highlightSlotId={!isManagerRound && !isMyTurn ? state.currentChoice?.targetSlot.slotId : null}
            accent={oppId === 'p1' ? 'emerald' : 'amber'}
            compact
          />
        </div>
      </div>
    </div>
  );
};
