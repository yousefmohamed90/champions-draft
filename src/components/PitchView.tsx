import React from 'react';
import {
  FORMATION_SLOTS,
  ROLE_SHORT_AR,
  type DraftedPick,
  type FormationId,
  type TeamStats,
} from '../shared/types.ts';

interface PitchViewProps {
  title: string;
  formation: FormationId | null;
  squadSize: 5 | 7 | 11;
  picks: DraftedPick[];
  stats: TeamStats;
  highlightSlotId?: string | null;
  selectedSlotId?: string | null;
  onSlotClick?: (slotId: string) => void;
  accent?: 'emerald' | 'amber';
  compact?: boolean;
}

export const PitchView: React.FC<PitchViewProps> = ({
  title,
  formation,
  squadSize,
  picks,
  stats,
  highlightSlotId,
  selectedSlotId,
  onSlotClick,
  accent = 'emerald',
  compact = false,
}) => {
  const safeFormation: FormationId = formation ?? '4-3-3';
  const slots = FORMATION_SLOTS[safeFormation][squadSize];
  const pickMap = new Map(picks.map((p) => [p.slotId, p]));

  return (
    <div className="overflow-hidden rounded-2xl border border-[#D2E0D6] bg-white shadow-[0_4px_16px_rgba(15,61,35,0.06)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#E3ECE6] px-3.5 py-2.5">
        <div className="min-w-0 truncate font-display text-sm font-extrabold text-[#0F2418]">
          {title}
        </div>
        <div className="flex items-center gap-2 text-xs shrink-0">
          <span className="font-num font-bold text-[#4B6355]">
            {formation ? safeFormation : '—'}
          </span>
          <span aria-hidden="true" className="text-[#C6D8CC]">·</span>
          <span
            className={`flex items-center gap-1 font-num font-extrabold ${
              accent === 'emerald' ? 'text-[#15803D]' : 'text-[#B45309]'
            }`}
          >
            <span aria-hidden="true" className="text-[10px]">◆</span>
            <span>
              {stats.chemistryScore}/{stats.maxChemistry}
            </span>
          </span>
        </div>
      </div>

      {/* Sunlit Stadium Green Pitch Canvas with Crisp White Chalk Lines */}
      <div
        className={`relative w-full overflow-hidden pitch-stripes ${
          compact ? 'aspect-[4/3]' : 'aspect-[4/4.3] sm:aspect-[5/4.5]'
        }`}
      >
        {/* Crisp Vector Field Markings */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          aria-hidden="true"
        >
          <rect x="4" y="4" width="92" height="92" fill="none" stroke="#ffffff" strokeWidth="0.6" />
          <line x1="4" y1="50" x2="96" y2="50" stroke="#ffffff" strokeWidth="0.55" />
          <circle cx="50" cy="50" r="10.5" fill="none" stroke="#ffffff" strokeWidth="0.55" />
          <circle cx="50" cy="50" r="0.9" fill="#ffffff" />
          {/* Top Penalty Box */}
          <rect x="24" y="4" width="52" height="16" fill="none" stroke="#ffffff" strokeWidth="0.55" />
          <rect x="37" y="4" width="26" height="6.5" fill="none" stroke="#ffffff" strokeWidth="0.55" />
          {/* Bottom Penalty Box */}
          <rect x="24" y="80" width="52" height="16" fill="none" stroke="#ffffff" strokeWidth="0.55" />
          <rect x="37" y="89.5" width="26" height="6.5" fill="none" stroke="#ffffff" strokeWidth="0.55" />
        </svg>

        {/* Formation Slots */}
        {slots.map((slot) => {
          const picked = pickMap.get(slot.slotId);
          const isTarget = highlightSlotId === slot.slotId;
          const isSelected = selectedSlotId === slot.slotId;
          const chemPts = picked ? picked.chemistryPoints : 0;
          const effOvr = picked
            ? Math.max(1, picked.player.ovr - picked.positionPenalty + chemPts)
            : 0;
          const shortName = picked
            ? picked.player.nameAr.split(' ').slice(-1)[0]
            : ROLE_SHORT_AR[slot.role];
          const isOutOfPos = Boolean(picked && picked.positionPenalty > 0);
          const clickable = Boolean(onSlotClick && picked);

          const circleClass = isSelected
            ? 'border-sky-300 bg-sky-600 text-white scale-115 ring-4 ring-sky-200/70 shadow-lg'
            : picked
              ? isOutOfPos
                ? picked.positionPenalty >= 6
                  ? 'border-red-300 bg-red-600 text-white shadow-md'
                  : 'border-amber-200 bg-amber-500 text-slate-950 shadow-md'
                : accent === 'emerald'
                  ? 'border-white bg-[#0F2418] text-amber-300 shadow-md'
                  : 'border-white bg-[#92400E] text-white shadow-md'
              : isTarget
                ? 'border-amber-300 bg-amber-400 text-[#0F2418] scale-110 shadow-lg'
                : 'border-white/75 bg-white/25 text-white backdrop-blur-[2px]';

          const inner = (
            <>
              <div
                className={`relative flex items-center justify-center rounded-full border-2 font-num text-[11px] font-black transition-transform ${
                  compact ? 'h-7 w-7 text-[10px]' : 'h-9 w-9 sm:h-10 sm:w-10'
                } ${circleClass}`}
              >
                {picked ? effOvr : slot.label}
                {isOutOfPos && (
                  <span
                    className={`absolute -top-1.5 -left-1.5 rounded px-1 text-[8px] font-black leading-tight ${
                      picked!.positionPenalty >= 6
                        ? 'bg-red-700 text-white'
                        : 'bg-amber-300 text-slate-950'
                    }`}
                  >
                    -{picked!.positionPenalty}
                  </span>
                )}
              </div>

              {picked && (
                <div
                  className="mt-0.5 flex items-center gap-[2px] rounded-full bg-[#0F2418]/85 px-1.5 py-[1px]"
                  title={
                    isOutOfPos
                      ? 'خارج المركز الأصلي: 0 تناغم'
                      : `التناغم: ${chemPts}/3`
                  }
                >
                  {[0, 1, 2].map((idx) => (
                    <span
                      key={idx}
                      aria-hidden="true"
                      className={`text-[7px] leading-none ${
                        idx < chemPts
                          ? chemPts === 3
                            ? 'text-emerald-400'
                            : 'text-amber-300'
                          : 'text-white/30'
                      }`}
                    >
                      ◆
                    </span>
                  ))}
                </div>
              )}

              <span className="mt-0.5 max-w-[78px] truncate rounded bg-[#0F2418]/85 px-1.5 py-0.5 text-[10px] font-bold text-white leading-none shadow-sm">
                {shortName}
              </span>
              {!compact && picked && (
                <span className="mt-0.5 text-[9px] font-num font-bold text-white/95 bg-[#0F2418]/65 rounded px-1 leading-tight">
                  {slot.role}
                  {isOutOfPos ? ` (${picked.player.roleLabel})` : ''}
                </span>
              )}
            </>
          );

          if (clickable) {
            return (
              <button
                key={slot.slotId}
                type="button"
                onClick={() => onSlotClick?.(slot.slotId)}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer hover:scale-105 transition-transform focus:outline-none"
                style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                title={`تبديل مركز ${picked!.player.nameAr}`}
              >
                {inner}
              </button>
            );
          }

          return (
            <div
              key={slot.slotId}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
            >
              {inner}
            </div>
          );
        })}
      </div>

      {/* Team power summary */}
      <div className="grid grid-cols-3 divide-x divide-x-reverse divide-[#E3ECE6] border-t border-[#E3ECE6] bg-[#F4F8F5] text-center">
        <div className="py-2">
          <div className="text-[10px] font-semibold text-[#4B6355]">الأساسي</div>
          <div className="font-num text-xs font-black text-[#0F2418]">
            {stats.baseSumRatings || '—'}
          </div>
        </div>
        <div className="py-2">
          <div className="text-[10px] font-semibold text-[#4B6355]">الكيمستري</div>
          <div className="font-num text-xs font-black text-[#15803D]">
            +{stats.chemistryBoostTotal}
          </div>
        </div>
        <div className="py-2">
          <div className="text-[10px] font-semibold text-[#4B6355]">القوة</div>
          <div
            className={`font-num text-xs font-black ${
              accent === 'emerald' ? 'text-[#15803D]' : 'text-[#B45309]'
            }`}
          >
            {stats.totalPower || '—'}
          </div>
        </div>
      </div>

      {!compact && stats.positionPenaltyTotal > 0 && (
        <div className="flex items-center justify-center border-t border-red-100 bg-red-50 px-2.5 py-1.5">
          <span className="text-[11px] font-num font-extrabold text-red-700">
            خصم مراكز -{stats.positionPenaltyTotal}
          </span>
        </div>
      )}
    </div>
  );
};
