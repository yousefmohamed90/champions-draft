import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Home, RotateCcw, Star, Trophy } from 'lucide-react';
import { ROLE_SHORT_AR, TACTIC_META, type SanitizedMatchState } from '../shared/types.ts';
import { sound } from '../lib/audio.ts';
import { PitchView } from './PitchView.tsx';

interface MatchFinishedModalProps {
  state: SanitizedMatchState;
  onRematch: () => void;
  onGoHome: () => void;
}

type DetailTab = 'SQUADS' | 'RATINGS';

export const MatchFinishedModal: React.FC<MatchFinishedModalProps> = ({
  state,
  onRematch,
  onGoHome,
}) => {
  const [tab, setTab] = useState<DetailTab>('SQUADS');
  const sim = state.simulation;
  const p1 = state.players.p1;
  const p2 = state.players.p2;
  const winnerId = sim?.winner ?? (p1.stats.totalPower >= p2.stats.totalPower ? 'p1' : 'p2');
  const winner = state.players[winnerId];

  useEffect(() => {
    sound.playGoal();
    const fire = () => {
      confetti({
        particleCount: 55,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#15803d', '#f59e0b', '#0ea5e9', '#ffffff'],
      });
    };
    fire();
    const timer = window.setTimeout(fire, 420);
    return () => window.clearTimeout(timer);
  }, []);

  const statRows = sim
    ? [
        { label: 'الأهداف المتوقعة (xG)', v1: sim.xg.p1.toFixed(2), v2: sim.xg.p2.toFixed(2), n1: sim.xg.p1, n2: sim.xg.p2 },
        { label: 'الاستحواذ', v1: `${sim.possession.p1}%`, v2: `${sim.possession.p2}%`, n1: sim.possession.p1, n2: sim.possession.p2 },
        { label: 'التسديدات', v1: String(sim.shots.p1), v2: String(sim.shots.p2), n1: sim.shots.p1, n2: sim.shots.p2 },
        { label: 'على المرمى', v1: String(sim.shotsOnTarget.p1), v2: String(sim.shotsOnTarget.p2), n1: sim.shotsOnTarget.p1, n2: sim.shotsOnTarget.p2 },
        { label: 'التصديات', v1: String(sim.saves.p1), v2: String(sim.saves.p2), n1: sim.saves.p1, n2: sim.saves.p2 },
        { label: 'الركنيات', v1: String(sim.corners.p1), v2: String(sim.corners.p2), n1: sim.corners.p1, n2: sim.corners.p2 },
      ]
    : [];

  return (
    <section className="mx-auto max-w-6xl px-3 sm:px-4 py-6 sm:py-8 space-y-5">
      {/* Winner Hero */}
      <div className="overflow-hidden rounded-2xl border border-[#D2E0D6] bg-white shadow-[0_10px_30px_rgba(15,61,35,0.1)]">
        <div className="pitch-stripes px-6 py-6 text-center text-white">
          <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-[#0F2418] shadow-md">
            <Trophy className="h-6 w-6" />
          </div>
          <div className="text-xs font-extrabold text-amber-200">البطل</div>
          <h2 className="font-display mt-0.5 text-2xl sm:text-4xl font-black">
            {winner.name}
          </h2>
        </div>

        <div className="p-5 sm:p-7 text-center">
          {/* Final Score (RTL: P1 RIGHT, P2 LEFT) */}
          <div dir="rtl" className="mx-auto grid max-w-lg grid-cols-3 items-center gap-3">
            <div className="min-w-0">
              <div className="font-display truncate text-sm sm:text-base font-black text-[#15803D]">
                {p1.name}
              </div>
              <div className="font-num text-[11px] font-bold text-[#4B6355]">
                قوة {p1.stats.totalPower} · ◆ {p1.stats.chemistryScore}/{p1.stats.maxChemistry}
              </div>
            </div>
            <div dir="rtl" className="flex items-center justify-center gap-3 rounded-xl border border-[#D2E0D6] bg-[#F4F8F5] py-2 text-3xl sm:text-5xl font-black">
              <span dir="ltr" className="font-num text-[#15803D]">
                {sim?.finalScore.p1 ?? 0}
              </span>
              <span className="text-[#C6D8CC] text-2xl select-none">-</span>
              <span dir="ltr" className="font-num text-[#B45309]">
                {sim?.finalScore.p2 ?? 0}
              </span>
            </div>
            <div className="min-w-0">
              <div className="font-display truncate text-sm sm:text-base font-black text-[#B45309]">
                {p2.name}
              </div>
              <div className="font-num text-[11px] font-bold text-[#4B6355]">
                قوة {p2.stats.totalPower} · ◆ {p2.stats.chemistryScore}/{p2.stats.maxChemistry}
              </div>
            </div>
          </div>

          {sim?.wentToPenalties && sim.penaltiesScore && (
            <div dir="rtl" className="mt-3 flex items-center justify-center gap-1.5 text-sm font-extrabold text-[#B45309]">
              <span>ركلات الترجيح:</span>
              <span dir="ltr" className="font-num text-[#15803D]">{sim.penaltiesScore.p1}</span>
              <span className="text-[#C6D8CC]">-</span>
              <span dir="ltr" className="font-num text-[#B45309]">{sim.penaltiesScore.p2}</span>
            </div>
          )}

          {sim?.mvp && (
            <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-950">
              <Star className="h-4 w-4 text-[#D97706] fill-[#D97706]" />
              <span>رجل المباراة:</span>
              <strong className="font-display">{sim.mvp.name}</strong>
              <span className="font-num rounded bg-[#15803D] px-1.5 py-0.5 text-[10px] font-black text-white">
                {sim.mvp.rating.toFixed(1)}
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onRematch}
              className="flex h-11 items-center gap-2 rounded-xl bg-[#15803D] px-6 text-sm font-extrabold text-white shadow-[0_6px_16px_rgba(21,128,61,0.28)] hover:bg-[#166534] transition"
            >
              <RotateCcw className="h-4 w-4" />
              <span>مباراة جديدة</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="flex h-11 items-center gap-2 rounded-xl border border-[#C6D8CC] bg-[#F4F8F5] px-5 text-sm font-bold text-[#0F2418] hover:bg-emerald-50 transition"
            >
              <Home className="h-4 w-4" />
              <span>الرئيسية</span>
            </button>
          </div>
        </div>
      </div>

      {/* Match Stats Comparison Bars */}
      {sim && (
        <div className="rounded-2xl border border-[#D2E0D6] bg-white p-5 space-y-3 shadow-[0_3px_14px_rgba(15,61,35,0.06)]">
          <h3 className="font-display text-base font-black text-[#0F2418]">إحصائيات المباراة</h3>
          <div className="space-y-3">
            {statRows.map((row) => {
              const total = Math.max(0.01, row.n1 + row.n2);
              const pct1 = row.n1 === 0 && row.n2 === 0 ? 50 : Math.round((row.n1 / total) * 100);
              return (
                <div key={row.label} className="space-y-1">
                  <div dir="rtl" className="flex items-center justify-between text-xs font-bold">
                    <span className="font-num text-[#15803D]">{row.v1}</span>
                    <span className="text-[#4B6355]">{row.label}</span>
                    <span className="font-num text-[#B45309]">{row.v2}</span>
                  </div>
                  <div dir="rtl" className="flex h-2 w-full overflow-hidden rounded-full bg-[#E3ECE6]">
                    <div className="h-full bg-[#15803D]" style={{ width: `${pct1}%` }} />
                    <div className="h-full bg-[#D97706]" style={{ width: `${100 - pct1}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Detail Tabs — ONLY Squads & Player Ratings (NO Score Log / Event Log!) */}
      <div className="rounded-2xl border border-[#D2E0D6] bg-white overflow-hidden shadow-[0_3px_14px_rgba(15,61,35,0.06)]">
        <div className="flex border-b border-[#E3ECE6] bg-[#F4F8F5]">
          {[
            { id: 'SQUADS' as DetailTab, label: 'التشكيلتان' },
            { id: 'RATINGS' as DetailTab, label: 'تقييم اللاعبين' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex-1 py-3 text-xs sm:text-sm font-extrabold border-b-2 transition whitespace-nowrap ${
                tab === item.id
                  ? 'border-[#15803D] text-[#15803D] bg-white'
                  : 'border-transparent text-[#4B6355] hover:text-[#0F2418]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-5">
          {tab === 'SQUADS' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-2">
                <PitchView
                  title={p1.name}
                  formation={p1.secretSetup?.formation ?? null}
                  squadSize={state.challenge.squadSize}
                  picks={p1.picks}
                  stats={p1.stats}
                  accent="emerald"
                />
                {p1.secretSetup?.tactic && (
                  <div className="text-center text-xs font-bold text-[#4B6355]">
                    {TACTIC_META[p1.secretSetup.tactic].name}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <PitchView
                  title={p2.name}
                  formation={p2.secretSetup?.formation ?? null}
                  squadSize={state.challenge.squadSize}
                  picks={p2.picks}
                  stats={p2.stats}
                  accent="amber"
                />
                {p2.secretSetup?.tactic && (
                  <div className="text-center text-xs font-bold text-[#4B6355]">
                    {TACTIC_META[p2.secretSetup.tactic].name}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'RATINGS' && sim && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(['p1', 'p2'] as const).map((tid) => {
                const list = sim.playerRatings.filter((r) => r.team === tid);
                return (
                  <div key={tid} className="space-y-2">
                    <div
                      className={`font-display text-sm font-black ${
                        tid === 'p1' ? 'text-[#15803D]' : 'text-[#B45309]'
                      }`}
                    >
                      {state.players[tid].name}
                    </div>
                    <div className="divide-y divide-[#E3ECE6] rounded-xl border border-[#D2E0D6] bg-[#F7FAF8]">
                      {list.map((r) => {
                        const badgeClass =
                          r.rating >= 8.0
                            ? 'bg-[#15803D] text-white'
                            : r.rating >= 7.0
                              ? 'bg-amber-400 text-[#0F2418]'
                              : 'bg-[#DCE7DF] text-[#0F2418]';
                        return (
                          <div key={r.playerId} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                            <div className="min-w-0">
                              <span className="font-bold text-[#0F2418]">{r.nameAr}</span>{' '}
                              <span className="text-[#4B6355] text-[10px]">
                                ({ROLE_SHORT_AR[r.role]})
                              </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {r.goals > 0 && <span className="font-num text-[10px] font-bold text-[#15803D]">{r.goals}G</span>}
                              {r.assists > 0 && <span className="font-num text-[10px] font-bold text-[#0284C7]">{r.assists}A</span>}
                              {r.saves > 0 && <span className="font-num text-[10px] font-bold text-[#B45309]">{r.saves}S</span>}
                              <span className={`font-num rounded px-1.5 py-0.5 text-[11px] font-black ${badgeClass}`}>
                                {r.rating.toFixed(1)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
