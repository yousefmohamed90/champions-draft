import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Lock,
  Shield,
  SlidersHorizontal,
  Swords,
  UserCheck,
} from 'lucide-react';
import { BUILT_IN_MANAGERS } from '../shared/managersData.ts';
import {
  ALL_DEPTHS,
  ALL_FORMATIONS,
  ALL_TACTICS,
  DEPTH_META,
  FORMATION_META,
  ROLE_SHORT_AR,
  TACTIC_META,
  type DefensiveDepth,
  type FormationId,
  type PlayerId,
  type SanitizedMatchState,
  type TacticId,
} from '../shared/types.ts';
import { CountryFlag } from './clubAssets.tsx';
import { PitchView } from './PitchView.tsx';

interface LineupSetupScreenProps {
  state: SanitizedMatchState;
  viewerId: PlayerId;
  isHalftime?: boolean;
  waitingForOpponent: boolean;
  controlsDisabled: boolean;
  onSwapSlots: (slotA: string, slotB: string) => void;
  onChangeFormation: (formation: FormationId) => void;
  onChangeTactic: (tactic: TacticId) => void;
  onChangeDepth: (depth: DefensiveDepth) => void;
  onReady: () => void;
}

const POPULAR_FORMATIONS: FormationId[] = ['4-2-3-1', '4-3-3-A', '4-4-2', '4-1-2-1-2'];

export const LineupSetupScreen: React.FC<LineupSetupScreenProps> = ({
  state,
  viewerId,
  isHalftime = false,
  waitingForOpponent,
  controlsDisabled,
  onSwapSlots,
  onChangeFormation,
  onChangeTactic,
  onChangeDepth,
  onReady,
}) => {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  const player = state.players[viewerId];
  const oppId: PlayerId = viewerId === 'p1' ? 'p2' : 'p1';
  const opp = state.players[oppId];
  const currentFormation: FormationId = player.secretSetup?.formation ?? '4-3-3';
  const currentTactic: TacticId = player.secretSetup?.tactic ?? 'BALANCED';
  const currentDepth: DefensiveDepth = player.secretSetup?.depth ?? 'BALANCED';
  const isConfirmed = isHalftime ? player.halftimeConfirmed : player.lineupConfirmed;
  const disabled = waitingForOpponent || controlsDisabled || isConfirmed;

  const selectedManager = player.managerId
    ? BUILT_IN_MANAGERS.find((m) => m.id === player.managerId) ?? null
    : null;

  const t = state.timeRemaining;
  const timerClass =
    t <= 7
      ? 'border-red-400 bg-red-50 text-red-700'
      : t <= 15
        ? 'border-amber-400 bg-amber-50 text-amber-800'
        : 'border-[#15803D] bg-emerald-50 text-[#14532D]';

  const handleSlotClick = (slotId: string) => {
    if (disabled) return;
    if (!selectedSlotId) {
      setSelectedSlotId(slotId);
      return;
    }
    if (selectedSlotId === slotId) {
      setSelectedSlotId(null);
      return;
    }
    onSwapSlots(selectedSlotId, slotId);
    setSelectedSlotId(null);
  };

  const selectedPick = selectedSlotId
    ? player.picks.find((p) => p.slotId === selectedSlotId) ?? null
    : null;

  const outOfPositionPicks = player.picks.filter((p) => p.positionPenalty > 0);
  const sim = state.simulation;

  return (
    <section className="mx-auto max-w-6xl px-3 sm:px-4 py-5 sm:py-6 space-y-4">
      {/* Header Banner + Countdown */}
      <div className="rounded-2xl border border-[#D2E0D6] bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_3px_14px_rgba(15,61,35,0.06)]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-bold text-[#15803D]">
            <ArrowLeftRight className="h-4 w-4 shrink-0" />
            <span>{isHalftime ? 'استراحة بين الشوطين' : 'تعديل التشكيلة قبل البداية'}</span>
          </div>
          <h2 className="font-display mt-0.5 text-xl sm:text-2xl font-black text-[#0F2418]">
            {player.name}
          </h2>
        </div>

        <div className={`flex items-center gap-2 rounded-xl border-2 px-4 py-2 ${timerClass}`}>
          <Clock className="h-5 w-5 shrink-0" />
          <div className="text-center">
            <div className="font-num text-2xl font-black leading-none">
              {String(t).padStart(2, '0')}
            </div>
            <div className="text-[10px] font-bold opacity-80 leading-none mt-0.5">ثانية</div>
          </div>
        </div>
      </div>

      {/* Halftime Score Strip */}
      {isHalftime && sim && (
        <div className="rounded-2xl border border-amber-300/80 bg-white p-4 shadow-[0_2px_10px_rgba(180,83,9,0.08)]">
          <div className="text-center text-[11px] font-bold text-[#B45309] mb-2">
            نتيجة الشوط الأول
          </div>
          <div dir="rtl" className="grid grid-cols-3 items-center gap-3 text-center">
            <div className="min-w-0">
              <div className="font-display truncate text-sm sm:text-base font-black text-[#15803D]">
                {state.players.p1.name}
              </div>
              <div className="font-num text-[11px] font-semibold text-[#4B6355]">
                xG {sim.xg.p1.toFixed(2)} · {sim.possession.p1}%
              </div>
            </div>
            <div dir="rtl" className="flex items-center justify-center gap-3 text-3xl font-black">
              <span dir="ltr" className="font-num text-[#15803D]">
                {sim.finalScore.p1}
              </span>
              <span className="text-[#C6D8CC] text-xl select-none">-</span>
              <span dir="ltr" className="font-num text-[#B45309]">
                {sim.finalScore.p2}
              </span>
            </div>
            <div className="min-w-0">
              <div className="font-display truncate text-sm sm:text-base font-black text-[#B45309]">
                {state.players.p2.name}
              </div>
              <div className="font-num text-[11px] font-semibold text-[#4B6355]">
                xG {sim.xg.p2.toFixed(2)} · {sim.possession.p2}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Swap Helper / Out of position alert */}
      {selectedPick ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-sky-300 bg-sky-50 px-4 py-2.5 text-xs font-bold text-sky-900">
          <span>
            محدد: <strong>{selectedPick.player.nameAr}</strong> ({ROLE_SHORT_AR[selectedPick.player.roleLabel]})
          </span>
          <button
            type="button"
            onClick={() => setSelectedSlotId(null)}
            className="font-extrabold text-sky-700 hover:underline whitespace-nowrap"
          >
            إلغاء
          </button>
        </div>
      ) : outOfPositionPicks.length > 0 ? (
        <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#B45309]" />
          <span>
            {outOfPositionPicks.length} خارج المركز (خصم <span className="font-num">-{player.stats.positionPenaltyTotal}</span>)
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Pitch */}
        <div className="lg:col-span-7">
          <PitchView
            title={`تشكيلة ${player.name}`}
            formation={currentFormation}
            squadSize={state.challenge.squadSize}
            picks={player.picks}
            stats={player.stats}
            selectedSlotId={selectedSlotId}
            onSlotClick={disabled ? undefined : handleSlotClick}
            accent={viewerId === 'p1' ? 'emerald' : 'amber'}
          />
        </div>

        {/* Tactical Controls */}
        <div className="lg:col-span-5 space-y-4">
          {/* Stats Summary */}
          <div className="rounded-2xl border border-[#D2E0D6] bg-white p-4 space-y-3 shadow-[0_3px_14px_rgba(15,61,35,0.05)]">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#0F2418]">
              <span>القوة والتناغم</span>
              <span className="font-num text-[#15803D] text-base">
                {player.stats.totalPower}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="rounded-xl bg-[#F4F8F5] border border-[#E3ECE6] p-2">
                <div className="text-[10px] font-semibold text-[#4B6355]">الأساسي</div>
                <div className="font-num text-sm font-black text-[#0F2418]">
                  {player.stats.baseSumRatings}
                </div>
              </div>
              <div className="rounded-xl bg-[#F4F8F5] border border-[#E3ECE6] p-2">
                <div className="text-[10px] font-semibold text-[#4B6355]">التناغم</div>
                <div className="font-num text-sm font-black text-[#B45309]">
                  {player.stats.chemistryScore}/{player.stats.maxChemistry}
                </div>
              </div>
              <div className="rounded-xl bg-[#F4F8F5] border border-[#E3ECE6] p-2">
                <div className="text-[10px] font-semibold text-[#4B6355]">الزيادة</div>
                <div className="font-num text-sm font-black text-[#15803D]">
                  +{player.stats.chemistryBoostTotal}
                </div>
              </div>
              <div className="rounded-xl bg-[#F4F8F5] border border-[#E3ECE6] p-2">
                <div className="text-[10px] font-semibold text-[#4B6355]">الأسلوب</div>
                <div className="font-num text-sm font-black text-[#0284C7]">
                  {player.stats.tacticFit}%
                </div>
              </div>
            </div>
          </div>

          {/* Locked Manager Badge (already picked in MANAGER_DRAFT!) */}
          <div className="rounded-2xl border border-[#D2E0D6] bg-white px-4 py-3 flex items-center justify-between gap-2 shadow-[0_2px_8px_rgba(15,61,35,0.04)]">
            <div className="flex items-center gap-2.5 min-w-0">
              {selectedManager ? (
                <CountryFlag
                  code={selectedManager.nationCode}
                  title={selectedManager.nation}
                  className="w-7 h-5 shrink-0"
                />
              ) : (
                <UserCheck className="h-4 w-4 shrink-0 text-[#4B6355]" />
              )}
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-[#4B6355]">المدرب</div>
                <div className="font-display truncate text-xs font-black text-[#0F2418]">
                  {selectedManager
                    ? `${selectedManager.nameAr} · ${selectedManager.league}`
                    : '—'}
                </div>
              </div>
            </div>
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#7A9283]" />
          </div>

          {/* Formation Selector */}
          <div className="rounded-2xl border border-[#D2E0D6] bg-white p-4 space-y-2.5 shadow-[0_3px_14px_rgba(15,61,35,0.05)]">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F2418]">
              <Shield className="h-4 w-4 text-[#15803D]" />
              <span>الخطة</span>
            </div>
            <select
              disabled={disabled}
              value={currentFormation}
              onChange={(e) => {
                setSelectedSlotId(null);
                onChangeFormation(e.target.value as FormationId);
              }}
              className="h-10 w-full rounded-xl border border-[#C6D8CC] bg-[#F7FAF8] px-3 text-xs font-bold text-[#0F2418] focus:border-[#15803D] focus:outline-none disabled:opacity-50"
            >
              {ALL_FORMATIONS.map((fid) => (
                <option key={fid} value={fid}>
                  {FORMATION_META[fid].label} — {FORMATION_META[fid].category}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-4 gap-1.5">
              {POPULAR_FORMATIONS.map((fid) => {
                const active = currentFormation === fid;
                return (
                  <button
                    key={fid}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setSelectedSlotId(null);
                      onChangeFormation(fid);
                    }}
                    className={`rounded-lg border px-1.5 py-1.5 text-center font-num text-[11px] font-bold transition disabled:opacity-50 ${
                      active
                        ? 'border-[#15803D] bg-[#15803D] text-white'
                        : 'border-[#D2E0D6] bg-[#F4F8F5] text-[#0F2418] hover:bg-emerald-50'
                    }`}
                  >
                    {FORMATION_META[fid].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Defensive Line Depth */}
          <div className="rounded-2xl border border-[#D2E0D6] bg-white p-4 space-y-2.5 shadow-[0_3px_14px_rgba(15,61,35,0.05)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F2418]">
                <SlidersHorizontal className="h-4 w-4 text-[#0284C7]" />
                <span>عمق الدفاع</span>
              </div>
              <span className="font-num text-[11px] font-extrabold text-[#0284C7]">
                {DEPTH_META[currentDepth].value}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {ALL_DEPTHS.map((d) => {
                const meta = DEPTH_META[d];
                const active = currentDepth === d;
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={disabled}
                    onClick={() => onChangeDepth(d)}
                    className={`rounded-xl border px-1.5 py-2 text-center transition disabled:opacity-50 ${
                      active
                        ? 'border-[#0284C7] bg-sky-50 text-sky-900'
                        : 'border-[#D2E0D6] bg-[#F4F8F5] text-[#4B6355] hover:bg-emerald-50'
                    }`}
                  >
                    <div className="font-num text-sm font-black leading-none">
                      {meta.value}
                    </div>
                    <div className="mt-1 text-[9px] font-bold leading-none">
                      {d === 'DEEP' ? 'عميق' : d === 'BALANCED' ? 'متوازن' : d === 'HIGH' ? 'متقدم' : 'ضاغط'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Playing Style */}
          <div className="rounded-2xl border border-[#D2E0D6] bg-white p-4 space-y-2.5 shadow-[0_3px_14px_rgba(15,61,35,0.05)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F2418]">
                <Swords className="h-4 w-4 text-[#D97706]" />
                <span>أسلوب اللعب</span>
              </div>
              <span className="font-num text-[11px] font-extrabold text-[#0284C7]">
                {player.stats.tacticFit}%
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {ALL_TACTICS.map((tid) => {
                const meta = TACTIC_META[tid];
                const active = currentTactic === tid;
                return (
                  <button
                    key={tid}
                    type="button"
                    disabled={disabled}
                    onClick={() => onChangeTactic(tid)}
                    className={`rounded-xl border px-2.5 py-2 text-right transition disabled:opacity-50 ${
                      active
                        ? 'border-[#D97706] bg-amber-50 text-amber-950 font-extrabold'
                        : 'border-[#D2E0D6] bg-[#F4F8F5] text-[#0F2418] hover:bg-emerald-50 font-semibold'
                    }`}
                  >
                    <div className="font-display text-xs truncate">{meta.name}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ready Button */}
          {waitingForOpponent || isConfirmed ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-4 text-sm font-extrabold text-[#14532D]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>تم التأكيد · في انتظار {opp.name}</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={controlsDisabled}
              onClick={onReady}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-6 text-base font-extrabold text-white shadow-[0_6px_16px_rgba(21,128,61,0.28)] hover:bg-[#166534] disabled:opacity-50 transition"
            >
              <span>{isHalftime ? 'ابدأ الشوط الثاني' : 'ابدأ الشوط الأول'}</span>
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
