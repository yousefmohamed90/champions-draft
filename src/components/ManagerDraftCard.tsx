import React from 'react';
import { TACTIC_META, type ManagerDef } from '../shared/types.ts';
import { CountryFlag } from './clubAssets.tsx';

interface ManagerDraftCardProps {
  manager: ManagerDef;
  chemDelta: number;
  canPick: boolean;
  onClick: () => void;
  animationDelayMs?: number;
}

const SHIELD_OUTER_PATH =
  'M 100 4 C 122 10, 152 12, 180 14 Q 194 15, 194 31 L 194 198 C 194 231, 166 248, 100 276 C 34 248, 6 231, 6 198 L 6 31 Q 6 15, 20 14 C 48 12, 78 10, 100 4 Z';

const SHIELD_INNER_PATH =
  'M 100 10.5 C 121 16, 150 18, 177 20 Q 187.5 21, 187.5 34 L 187.5 196 C 187.5 225, 162 241, 100 268 C 38 241, 12.5 225, 12.5 196 L 12.5 34 Q 12.5 21, 23 20 C 50 18, 79 16, 100 10.5 Z';

export const ManagerDraftCard: React.FC<ManagerDraftCardProps> = ({
  manager,
  chemDelta,
  canPick,
  onClick,
  animationDelayMs = 0,
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');

  return (
    <button
      type="button"
      disabled={!canPick}
      onClick={onClick}
      style={{ animationDelay: `${animationDelayMs}ms` }}
      className={`animate-card-deal group relative flex w-full max-w-[215px] mx-auto flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600 transition-transform duration-200 ${
        canPick
          ? 'cursor-pointer hover:-translate-y-1.5 active:scale-[0.98] hover:drop-shadow-[0_12px_20px_rgba(20,83,45,0.34)]'
          : 'opacity-75 cursor-default'
      }`}
    >
      <div className="@container relative w-full aspect-[5/7] select-none text-white">
        <svg
          viewBox="0 0 200 280"
          className="absolute inset-0 h-full w-full drop-shadow-[0_6px_14px_rgba(15,36,24,0.24)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`mbg_${uid}`} x1="0" y1="0" x2="0.45" y2="1">
              <stop offset="0%" stopColor="#166534" />
              <stop offset="52%" stopColor="#14532d" />
              <stop offset="100%" stopColor="#0a2e1a" />
            </linearGradient>
            <linearGradient id={`mrim_${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="52%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#854d0e" />
            </linearGradient>
            <clipPath id={`mclip_${uid}`}>
              <path d={SHIELD_OUTER_PATH} />
            </clipPath>
          </defs>
          <path d={SHIELD_OUTER_PATH} fill={`url(#mbg_${uid})`} />
          <g clipPath={`url(#mclip_${uid})`}>
            <polygon points="100,4 194,14 100,148" fill="#ffffff" fillOpacity="0.06" />
            <polygon points="18,0 56,0 -10,180 -48,180" fill="#ffffff" fillOpacity="0.07" />
          </g>
          <path
            d={SHIELD_OUTER_PATH}
            fill="none"
            stroke={`url(#mrim_${uid})`}
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path
            d={SHIELD_INNER_PATH}
            fill="none"
            stroke="#fde68a"
            strokeOpacity="0.38"
            strokeWidth="1.1"
          />
        </svg>

        <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-[9%] pt-[11%] pb-[13%]">
          <div className="font-num text-[5cqi] font-extrabold tracking-[0.2em] text-amber-300 leading-none">
            MANAGER
          </div>

          {/* Crisp Suit/Tactic Emblem */}
          <div className="flex flex-1 min-h-0 items-center justify-center">
            <svg
              viewBox="0 0 100 84"
              className="w-[62%] max-h-[85%] drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)] transition-transform duration-200 group-hover:scale-105"
              aria-hidden="true"
            >
              {/* Suit Shoulders */}
              <path
                d="M14 78 L22 36 Q38 24 50 24 Q62 24 78 36 L86 78 Z"
                fill="#0f172a"
                stroke="#fde68a"
                strokeWidth="1.4"
                strokeOpacity="0.5"
              />
              {/* Crisp Shirt V & Tie */}
              <polygon points="39,27 50,52 61,27" fill="#f8fafc" />
              <polygon points="48,32 52,32 54,54 50,60 46,54" fill="#d97706" />
              {/* Collar Lapels */}
              <path d="M39 27 L31 44 L47 56 Z" fill="#1e293b" />
              <path d="M61 27 L69 44 L53 56 Z" fill="#1e293b" />
              {/* Head */}
              <circle cx="50" cy="14" r="10.5" fill="#e2e8f0" fillOpacity="0.92" />
            </svg>
          </div>

          {/* Name & Meta */}
          <div className="w-full shrink-0">
            <div
              className="mx-auto mb-[2cqi] h-px w-[92%]"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(253,230,138,0.45), transparent)',
              }}
            />
            <div className="font-display truncate text-[8.8cqi] font-black leading-[1.18] text-white">
              {manager.nameAr}
            </div>
            <div className="mt-[1.4cqi] truncate text-[5.4cqi] font-semibold text-emerald-100/90 leading-tight">
              {TACTIC_META[manager.preferredTactic].name}
            </div>
            <div
              className="mx-auto my-[2cqi] h-px w-[84%]"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(253,230,138,0.45), transparent)',
              }}
            />
            <div dir="ltr" className="flex items-center justify-center gap-[3.5cqi]">
              <CountryFlag
                code={manager.nationCode}
                title={manager.nation}
                className="w-[14cqi] h-[9.4cqi]"
              />
              <span className="font-num text-[5cqi] font-extrabold text-amber-200 truncate leading-none">
                {manager.league}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Chemistry Bonus beneath card */}
      <div className="mt-1.5 text-[11px] font-bold leading-tight">
        {chemDelta > 0 ? (
          <span className="font-num text-emerald-700 font-extrabold">+{chemDelta} ◆ تناغم</span>
        ) : (
          <span className="text-[#4B6355]">+1 {manager.nation} · +1 {manager.league}</span>
        )}
      </div>
    </button>
  );
};
