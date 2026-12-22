import React, { useEffect, useRef, useState } from 'react';
import { FastForward, Pause, Play, SlidersHorizontal, Trophy } from 'lucide-react';
import type { MatchSimulation, SanitizedMatchState, SimEvent } from '../shared/types.ts';
import { sound } from '../lib/audio.ts';

interface MatchSimScreenProps {
  state: SanitizedMatchState;
  simulation: Omit<MatchSimulation, 'internal'>;
  half: 1 | 2;
  onComplete: () => void;
}

function getMarkerColor(ev: SimEvent): string | null {
  if (ev.type === 'GOAL') return ev.team === 'p1' ? 'bg-emerald-500 ring-white' : 'bg-amber-500 ring-white';
  if (ev.type === 'PENALTY') return 'bg-sky-500 ring-white';
  if (ev.type === 'YELLOW') return 'bg-yellow-400 ring-white';
  if (ev.type === 'POST') return 'bg-orange-500 ring-white';
  if (ev.type === 'SAVE') return 'bg-cyan-500 ring-white';
  return null;
}

/**
 * Computes animated ball X position (0 = left/P2 goal, 100 = right/P1 goal)
 * so P1 attacks from RIGHT -> LEFT and P2 attacks from LEFT -> RIGHT.
 */
function getBallCoords(ev: SimEvent | undefined): { x: number; y: number } {
  if (!ev) return { x: 50, y: 50 };
  if (ev.type === 'GOAL' || ev.type === 'PENALTY') {
    if (ev.team === 'p1') return { x: 9, y: 50 };
    if (ev.team === 'p2') return { x: 91, y: 50 };
  }
  if (ev.type === 'SAVE' || ev.type === 'POST' || ev.type === 'CORNER') {
    const cornerY = ev.type === 'CORNER' ? 14 : ev.type === 'POST' ? 40 : 50;
    if (ev.team === 'p1') return { x: 15, y: cornerY };
    if (ev.team === 'p2') return { x: 85, y: cornerY };
  }
  if (ev.type === 'CHANCE') {
    if (ev.team === 'p1') return { x: 24, y: 36 + ((ev.minute * 13) % 28) };
    if (ev.team === 'p2') return { x: 76, y: 36 + ((ev.minute * 13) % 28) };
  }
  const shift = Math.max(-30, Math.min(30, ev.momentum * 0.6));
  return { x: 50 - shift, y: 50 + Math.sin(ev.minute) * 14 };
}

export const MatchSimScreen: React.FC<MatchSimScreenProps> = ({
  state,
  simulation,
  half,
  onComplete,
}) => {
  const startCount = half === 2 ? Math.max(1, simulation.h1EventCount + 1) : 1;
  const [visibleCount, setVisibleCount] = useState(startCount);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [banner, setBanner] = useState<{ text: string; tone: 'goal' | 'pen' } | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const lastProcessedRef = useRef<number>(startCount);

  useEffect(() => {
    const nextStart = half === 2 ? Math.max(1, simulation.h1EventCount + 1) : 1;
    setVisibleCount(nextStart);
    lastProcessedRef.current = nextStart;
    setPaused(false);
    sound.playWhistle();
  }, [half, simulation.h1EventCount]);

  const visibleEvents: SimEvent[] = simulation.events.slice(0, visibleCount);
  const latestEvent = visibleEvents[visibleEvents.length - 1] ?? simulation.events[0];
  const isDone = visibleCount >= simulation.events.length;

  useEffect(() => {
    if (paused || isDone) return;
    const delay = speed === 2 ? 480 : 980;
    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + 1, simulation.events.length));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [paused, isDone, speed, visibleCount, simulation.events.length]);

  useEffect(() => {
    if (visibleCount <= lastProcessedRef.current) return;
    lastProcessedRef.current = visibleCount;
    const ev = simulation.events[visibleCount - 1];
    if (!ev) return;

    let clearTimer: number | undefined;
    if (ev.type === 'GOAL') {
      sound.playGoal();
      const teamName = ev.team ? state.players[ev.team].name : '';
      setBanner({ text: `هدف · ${teamName} (${ev.playerName ?? ''})`, tone: 'goal' });
      clearTimer = window.setTimeout(() => setBanner(null), 1700);
    } else if (ev.type === 'PENALTY' && ev.team) {
      sound.playGoal();
      const teamName = state.players[ev.team].name;
      setBanner({ text: `ركلة جزاء · ${teamName}`, tone: 'pen' });
      clearTimer = window.setTimeout(() => setBanner(null), 1700);
    } else if (ev.type === 'PENALTY' || ev.type === 'FULLTIME' || ev.type === 'HALFTIME') {
      sound.playWhistle();
    }

    return () => {
      if (clearTimer !== undefined) window.clearTimeout(clearTimer);
    };
  }, [visibleCount, simulation.events, state.players]);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [visibleCount]);

  const momentumPct = Math.max(10, Math.min(90, 50 + (latestEvent?.momentum ?? 0)));
  const maxMinute = simulation.wentToExtraTime ? 120 : 90;
  const progressPct = Math.min(100, Math.round(((latestEvent?.minute ?? 0) / maxMinute) * 100));
  const p1 = state.players.p1;
  const p2 = state.players.p2;
  const ball = getBallCoords(latestEvent);

  return (
    <section className="mx-auto max-w-4xl px-3 sm:px-4 py-5 sm:py-7 space-y-4">
      {/* Live Stadium Broadcast Scoreboard */}
      <div className="overflow-hidden rounded-2xl border border-[#D2E0D6] bg-white shadow-[0_6px_24px_rgba(15,61,35,0.08)]">
        {/* Top Broadcast Bar */}
        <div className="bg-[#14532D] px-4 py-2 text-center text-xs font-extrabold text-amber-300">
          {half === 1 ? 'الشوط الأول' : 'الشوط الثاني'} · {state.challenge.title}
        </div>

        <div className="p-4 sm:p-6">
          {/* Scoreboard RTL: P1 RIGHT, Score CENTER, P2 LEFT */}
          <div dir="rtl" className="grid grid-cols-3 items-center gap-2 sm:gap-4">
            <div className="text-center min-w-0">
              <div className="font-display truncate text-base sm:text-xl font-black text-[#15803D]">
                {p1.name}
              </div>
              <div className="mt-0.5 font-num text-[11px] font-bold text-[#4B6355]">
                xG {(latestEvent?.xgAfter.p1 ?? 0).toFixed(2)}
              </div>
            </div>

            <div className="flex flex-col items-center">
              <div
                dir="rtl"
                className="flex items-center justify-center gap-3 sm:gap-5 rounded-xl border border-[#D2E0D6] bg-[#F4F8F5] px-4 py-2 text-3xl sm:text-5xl font-black"
              >
                <span
                  key={`p1-${latestEvent?.scoreAfter.p1 ?? 0}`}
                  dir="ltr"
                  className="font-num animate-score-pop text-[#15803D]"
                >
                  {latestEvent?.scoreAfter.p1 ?? 0}
                </span>
                <span className="text-[#B8CBBF] text-2xl select-none">-</span>
                <span
                  key={`p2-${latestEvent?.scoreAfter.p2 ?? 0}`}
                  dir="ltr"
                  className="font-num animate-score-pop text-[#B45309]"
                >
                  {latestEvent?.scoreAfter.p2 ?? 0}
                </span>
              </div>
              <div className="mt-1.5 font-num text-xs font-black text-[#B45309]">
                {latestEvent?.minute ?? 0}&apos;
              </div>
            </div>

            <div className="text-center min-w-0">
              <div className="font-display truncate text-base sm:text-xl font-black text-[#B45309]">
                {p2.name}
              </div>
              <div className="mt-0.5 font-num text-[11px] font-bold text-[#4B6355]">
                xG {(latestEvent?.xgAfter.p2 ?? 0).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Goal Banner */}
          {banner && (
            <div
              className={`animate-goal-flash mt-4 rounded-xl border-2 px-4 py-2.5 text-center font-display text-base sm:text-lg font-black ${
                banner.tone === 'goal'
                  ? 'border-[#15803D] bg-emerald-50 text-[#14532D]'
                  : 'border-sky-500 bg-sky-50 text-sky-900'
              }`}
            >
              {banner.text}
            </div>
          )}

          {/* LIVE MINI FOOTBALL PITCH RADAR */}
          <div className="relative mt-4 w-full overflow-hidden rounded-xl border-2 border-[#14532D]/40 pitch-stripes-h aspect-[16/6.6] shadow-inner">
            <svg
              viewBox="0 0 100 42"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {/* Pitch Chalk Lines */}
              <rect x="2" y="2" width="96" height="38" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="0.6" />
              <line x1="50" y1="2" x2="50" y2="40" stroke="rgba(255,255,255,0.75)" strokeWidth="0.6" />
              <circle cx="50" cy="21" r="6.5" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="0.6" />
              <circle cx="50" cy="21" r="0.8" fill="#ffffff" />
              {/* Left (P2) Penalty Box */}
              <rect x="2" y="10" width="13" height="22" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="0.6" />
              <rect x="2" y="15" width="4.5" height="12" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="0.6" />
              {/* Right (P1) Penalty Box */}
              <rect x="85" y="10" width="13" height="22" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="0.6" />
              <rect x="93.5" y="15" width="4.5" height="12" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="0.6" />

              {/* Subtle Goals */}
              <rect x="0.6" y="17.5" width="1.4" height="7" fill="#f59e0b" fillOpacity="0.85" />
              <rect x="98" y="17.5" width="1.4" height="7" fill="#22c55e" fillOpacity="0.85" />

              {/* Active Attack Zone Highlight */}
              {latestEvent?.team === 'p1' && (
                <rect x="2" y="2" width="38" height="38" fill="#4ade80" fillOpacity="0.16" />
              )}
              {latestEvent?.team === 'p2' && (
                <rect x="60" y="2" width="38" height="38" fill="#fbbf24" fillOpacity="0.18" />
              )}
            </svg>

            {/* Animated Football */}
            <div
              dir="ltr"
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-out"
              style={{ left: `${ball.x}%`, top: `${ball.y}%` }}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6 drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]" aria-hidden="true">
                <circle cx="12" cy="12" r="10.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
                <polygon points="12,7 15.8,9.8 14.3,14.2 9.7,14.2 8.2,9.8" fill="#0f172a" />
              </svg>
            </div>

            {/* Subtle P1/P2 Side Labels */}
            <div className="pointer-events-none absolute bottom-1.5 right-2.5 rounded bg-[#0F2418]/75 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
              {p1.name}
            </div>
            <div className="pointer-events-none absolute bottom-1.5 left-2.5 rounded bg-[#0F2418]/75 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
              {p2.name}
            </div>
          </div>

          {/* Match Timeline */}
          <div className="mt-4">
            <div dir="ltr" className="mb-1 flex items-center justify-between font-num text-[10px] font-bold text-[#4B6355]">
              <span>0&apos;</span>
              <span>45&apos;</span>
              <span>{maxMinute}&apos;</span>
            </div>
            <div dir="ltr" className="relative h-2.5 w-full rounded-full bg-[#E3ECE6]">
              <div
                className="h-full rounded-full bg-[#15803D] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
              <div
                className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#0F2418]/25"
                style={{ left: `${(45 / maxMinute) * 100}%` }}
              />
              {visibleEvents.map((ev, idx) => {
                const color = getMarkerColor(ev);
                if (!color) return null;
                const left = Math.min(99, Math.max(1, (ev.minute / maxMinute) * 100));
                return (
                  <span
                    key={`mk-${ev.minute}-${idx}`}
                    title={`${ev.minute}' ${ev.description}`}
                    className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ${color}`}
                    style={{ left: `${left}%` }}
                  />
                );
              })}
            </div>
          </div>

          {/* Momentum Bar */}
          <div className="mt-3">
            <div dir="rtl" className="mb-1 flex items-center justify-between text-[11px] font-bold">
              <span className="text-[#15803D]">{p1.name}</span>
              <span className="text-[#4B6355] text-[10px]">السيطرة</span>
              <span className="text-[#B45309]">{p2.name}</span>
            </div>
            <div dir="rtl" className="flex h-2 w-full overflow-hidden rounded-full bg-[#E3ECE6]">
              <div
                className="h-full bg-[#15803D] transition-all duration-300"
                style={{ width: `${momentumPct}%` }}
              />
              <div
                className="h-full bg-[#D97706] transition-all duration-300"
                style={{ width: `${100 - momentumPct}%` }}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {!isDone && (
              <>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="flex h-10 items-center gap-1.5 rounded-xl border border-[#D2E0D6] bg-[#F4F8F5] px-4 text-xs font-bold text-[#0F2418] hover:bg-emerald-50 transition whitespace-nowrap"
                >
                  {paused ? <Play className="h-4 w-4 text-[#15803D]" /> : <Pause className="h-4 w-4 text-[#D97706]" />}
                  <span>{paused ? 'متابعة' : 'إيقاف'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
                  className={`flex h-10 items-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition whitespace-nowrap ${
                    speed === 2
                      ? 'border-[#D97706] bg-amber-50 text-[#B45309]'
                      : 'border-[#D2E0D6] bg-[#F4F8F5] text-[#0F2418] hover:bg-emerald-50'
                  }`}
                >
                  <FastForward className="h-4 w-4" />
                  <span className="font-num">{speed}x</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(simulation.events.length)}
                  className="h-10 rounded-xl border border-[#D2E0D6] bg-[#F4F8F5] px-4 text-xs font-bold text-[#4B6355] hover:text-[#0F2418] transition whitespace-nowrap"
                >
                  {half === 1 ? 'تخطي للاستراحة' : 'تخطي للنهاية'}
                </button>
              </>
            )}

            {isDone && (
              <button
                type="button"
                onClick={onComplete}
                className="flex h-11 items-center gap-2 rounded-xl bg-[#15803D] px-6 text-sm font-extrabold text-white shadow-[0_6px_16px_rgba(21,128,61,0.28)] hover:bg-[#166534] transition whitespace-nowrap"
              >
                {half === 1 ? (
                  <>
                    <SlidersHorizontal className="h-4 w-4" />
                    <span>الاستراحة</span>
                  </>
                ) : (
                  <>
                    <Trophy className="h-4 w-4" />
                    <span>النتيجة النهائية</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Commentary Feed */}
      <div className="rounded-2xl border border-[#D2E0D6] bg-white p-4 sm:p-5 shadow-[0_3px_14px_rgba(15,61,35,0.06)]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-sm font-black text-[#0F2418]">أحداث المباراة</h3>
          <span className="font-num text-xs font-bold text-[#4B6355]">
            {visibleCount}/{simulation.events.length}
          </span>
        </div>

        <div ref={feedRef} className="max-h-[300px] space-y-2 overflow-y-auto pl-1">
          {visibleEvents.map((ev, idx) => {
            const isGoal = ev.type === 'GOAL';
            const isPen = ev.type === 'PENALTY';
            const isYellow = ev.type === 'YELLOW';
            const isPhase =
              ev.type === 'FULLTIME' || ev.type === 'HALFTIME' || ev.type === 'SECOND_HALF';

            const rowStyle = isGoal
              ? 'border-[#15803D]/45 bg-emerald-50 text-[#14532D] font-bold'
              : isPen
                ? 'border-sky-400 bg-sky-50 text-sky-900 font-bold'
                : isYellow
                  ? 'border-yellow-400 bg-yellow-50 text-yellow-900'
                  : isPhase
                    ? 'border-amber-300 bg-amber-50 text-amber-950 font-bold'
                    : 'border-[#E3ECE6] bg-[#F7FAF8] text-[#0F2418]';

            return (
              <div
                key={`${ev.minute}-${idx}`}
                className={`animate-card-deal flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${rowStyle}`}
              >
                <span className="font-num mt-0.5 w-9 shrink-0 text-xs font-black text-[#B45309]">
                  {ev.minute}&apos;
                </span>
                <div className="min-w-0 flex-1">
                  <p className="leading-relaxed">{ev.description}</p>
                </div>
              </div>
            );
          })}

          {half === 2 && isDone && simulation.wentToPenalties && simulation.penaltyKicks.length > 0 && (
            <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="font-display text-sm font-black text-[#B45309]">ركلات الترجيح</h4>
                <div dir="rtl" className="flex items-center gap-2 text-sm font-black">
                  <span className="text-[#15803D] text-xs">{p1.name}</span>
                  <span dir="ltr" className="font-num text-[#15803D]">{simulation.penaltiesScore?.p1}</span>
                  <span className="text-[#4B6355]">-</span>
                  <span dir="ltr" className="font-num text-[#B45309]">{simulation.penaltiesScore?.p2}</span>
                  <span className="text-[#B45309] text-xs">{p2.name}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                {simulation.penaltyKicks.map((pk) => (
                  <div
                    key={pk.order}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 font-bold ${
                      pk.scored ? 'bg-emerald-100 text-[#14532D]' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    <span className="truncate">
                      {pk.taker} ({state.players[pk.team].name})
                    </span>
                    <span className="shrink-0">{pk.scored ? 'هدف' : 'أُهدرت'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
