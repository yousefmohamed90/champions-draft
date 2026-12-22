import React from 'react';
import type { FootballPlayer } from '../shared/types.ts';
import {
  CountryFlag,
  getClubBrand,
  isLightHex,
} from './clubAssets.tsx';

interface FifaPlayerCardProps {
  player: FootballPlayer;
  canPick: boolean;
  onClick: () => void;
  clubCount: number;
  nationCount: number;
  leagueCount: number;
  clubThresholds: [number, number, number];
  nationThresholds: [number, number, number];
  leagueThresholds: [number, number, number];
  animationDelayMs?: number;
}

interface CardTheme {
  bgTop: string;
  bgMid: string;
  bgBot: string;
  rimTop: string;
  rimMid: string;
  rimBot: string;
  innerStroke: string;
  halo: string;
  facet: string;
  ink: string;
  subInk: string;
  dividerColor: string;
  tierLabel?: string;
  hoverShadow: string;
}

const SHIELD_OUTER_PATH =
  'M 100 4 C 122 10, 152 12, 180 14 Q 194 15, 194 31 L 194 198 C 194 231, 166 248, 100 276 C 34 248, 6 231, 6 198 L 6 31 Q 6 15, 20 14 C 48 12, 78 10, 100 4 Z';

const SHIELD_INNER_PATH =
  'M 100 10.5 C 121 16, 150 18, 177 20 Q 187.5 21, 187.5 34 L 187.5 196 C 187.5 225, 162 241, 100 268 C 38 241, 12.5 225, 12.5 196 L 12.5 34 Q 12.5 21, 23 20 C 50 18, 79 16, 100 10.5 Z';

export const FifaPlayerCard: React.FC<FifaPlayerCardProps> = ({
  player,
  canPick,
  onClick,
  clubCount,
  nationCount,
  leagueCount,
  clubThresholds,
  nationThresholds,
  leagueThresholds,
  animationDelayMs = 0,
}) => {
  const isLegend = player.era === 'LEGEND';
  const isElite = !isLegend && player.ovr >= 90;
  const isGoldRare = !isLegend && !isElite && player.ovr >= 85;
  const isGoldStd = !isLegend && !isElite && !isGoldRare && player.ovr >= 80;
  const isGK = player.roleLabel === 'GK';

  const kit = getClubBrand(player.club);
  const sleeveColor = kit.pattern === 'sleeves' && kit.sleeve ? kit.sleeve : kit.primary;

  const driStat = isGK
    ? Math.round(player.ratings.pas * 0.6 + player.ratings.pac * 0.4)
    : Math.round(player.ratings.pac * 0.35 + player.ratings.pas * 0.4 + player.ratings.sho * 0.25);

  const leftStats = isGK
    ? [
        { k: 'DIV', v: player.ratings.pac },
        { k: 'HAN', v: player.ratings.sho },
        { k: 'KIC', v: player.ratings.pas },
      ]
    : [
        { k: 'PAC', v: player.ratings.pac },
        { k: 'SHO', v: player.ratings.sho },
        { k: 'PAS', v: player.ratings.pas },
      ];

  const rightStats = isGK
    ? [
        { k: 'REF', v: player.ratings.def },
        { k: 'SPD', v: Math.max(45, Math.round(player.ratings.pac * 0.65)) },
        { k: 'POS', v: player.ratings.phy },
      ]
    : [
        { k: 'DRI', v: driStat },
        { k: 'DEF', v: player.ratings.def },
        { k: 'PHY', v: player.ratings.phy },
      ];

  // Clear FIFA-style power tier colors
  const theme: CardTheme = isLegend
    ? {
        // ICON Legend: Cream Ivory & Champagne Gold
        bgTop: '#fffdf7',
        bgMid: '#ecdcaf',
        bgBot: '#b89448',
        rimTop: '#fffef5',
        rimMid: '#d4ab4e',
        rimBot: '#7a591b',
        innerStroke: '#6b4d18',
        halo: '#ffffff',
        facet: '#ffffff',
        ink: 'text-[#241906]',
        subInk: 'text-[#4c3712]',
        dividerColor: 'rgba(76, 55, 18, 0.34)',
        tierLabel: 'ICON',
        hoverShadow: 'hover:drop-shadow-[0_12px_20px_rgba(184,148,72,0.42)]',
      }
    : isElite
      ? {
          // 90+ Elite: Royal Champions Blue & Gold
          bgTop: '#1d4ed8',
          bgMid: '#1e3a8a',
          bgBot: '#0f1f4d',
          rimTop: '#fef08a',
          rimMid: '#60a5fa',
          rimBot: '#ca8a04',
          innerStroke: '#fde68a',
          halo: '#93c5fd',
          facet: '#bfdbfe',
          ink: 'text-[#fef08a]',
          subInk: 'text-[#e0f2fe]',
          dividerColor: 'rgba(254, 240, 138, 0.36)',
          tierLabel: '90+',
          hoverShadow: 'hover:drop-shadow-[0_12px_22px_rgba(29,78,216,0.42)]',
        }
      : isGoldRare
        ? {
            // 85-89 Gold Rare: Bright Radiant Championship Gold
            bgTop: '#fef08a',
            bgMid: '#eab308',
            bgBot: '#a16207',
            rimTop: '#fefce8',
            rimMid: '#f59e0b',
            rimBot: '#78350f',
            innerStroke: '#593c09',
            halo: '#fef9c3',
            facet: '#fef9c3',
            ink: 'text-[#221502]',
            subInk: 'text-[#3f2804]',
            dividerColor: 'rgba(63, 40, 4, 0.34)',
            hoverShadow: 'hover:drop-shadow-[0_12px_20px_rgba(234,179,8,0.42)]',
          }
        : isGoldStd
          ? {
              // 80-84 Standard Gold: Warm Matte Amber-Bronze
              bgTop: '#f3e5c3',
              bgMid: '#d0ac68',
              bgBot: '#8f6b32',
              rimTop: '#faf3e0',
              rimMid: '#c49a4c',
              rimBot: '#5c4119',
              innerStroke: '#4a3312',
              halo: '#fffbeb',
              facet: '#faf3e0',
              ink: 'text-[#261a07]',
              subInk: 'text-[#422f10]',
              dividerColor: 'rgba(66, 47, 16, 0.3)',
              hoverShadow: 'hover:drop-shadow-[0_10px_18px_rgba(143,107,50,0.34)]',
            }
          : {
              // <80 Silver
              bgTop: '#f1f5f9',
              bgMid: '#cbd5e1',
              bgBot: '#7c8b9e',
              rimTop: '#ffffff',
              rimMid: '#94a3b8',
              rimBot: '#475569',
              innerStroke: '#334155',
              halo: '#ffffff',
              facet: '#ffffff',
              ink: 'text-[#0f172a]',
              subInk: 'text-[#1e293b]',
              dividerColor: 'rgba(15, 23, 42, 0.25)',
              hoverShadow: 'hover:drop-shadow-[0_10px_16px_rgba(100,116,139,0.3)]',
            };

  const nextClubHit = clubThresholds.includes(clubCount + 1);
  const nextNationHit = nationThresholds.includes(nationCount + 1);
  const nextLeagueHit = leagueThresholds.includes(leagueCount + 1);

  const chemHints: Array<{ label: string; color: string }> = [];
  if (clubCount > 0) {
    chemHints.push({
      label: `نادي ${clubCount + 1}${nextClubHit ? ' ◆' : ''}`,
      color: nextClubHit ? 'text-emerald-700 font-extrabold' : 'text-emerald-700/80 font-medium',
    });
  }
  if (nationCount > 0) {
    chemHints.push({
      label: `جنسية ${nationCount + 1}${nextNationHit ? ' ◆' : ''}`,
      color: nextNationHit ? 'text-amber-700 font-extrabold' : 'text-amber-700/80 font-medium',
    });
  }
  if (leagueCount > 0) {
    chemHints.push({
      label: `دوري ${leagueCount + 1}${nextLeagueHit ? ' ◆' : ''}`,
      color: nextLeagueHit ? 'text-sky-700 font-extrabold' : 'text-sky-700/80 font-medium',
    });
  }

  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const numInk = isLightHex(kit.primary) ? '#0f172a' : '#f8fafc';
  const hasPattern = kit.pattern !== 'solid' && kit.pattern !== 'sleeves';
  const numOutline = hasPattern ? (isLightHex(numInk) ? '#0f172a' : '#f8fafc') : 'none';

  return (
    <button
      type="button"
      disabled={!canPick}
      onClick={onClick}
      style={{ animationDelay: `${animationDelayMs}ms` }}
      className={`animate-card-deal group relative flex w-full max-w-[215px] mx-auto flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600 transition-transform duration-200 ${
        canPick
          ? `cursor-pointer hover:-translate-y-1.5 active:scale-[0.98] ${theme.hoverShadow}`
          : 'opacity-75 cursor-default'
      }`}
    >
      {/* Container-query locked 5:7 Vector Shield */}
      <div className={`@container relative w-full aspect-[5/7] select-none ${theme.ink}`}>
        <svg
          viewBox="0 0 200 280"
          className="absolute inset-0 h-full w-full drop-shadow-[0_6px_14px_rgba(15,36,24,0.22)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`bg_${uid}`} x1="0" y1="0" x2="0.45" y2="1">
              <stop offset="0%" stopColor={theme.bgTop} />
              <stop offset="48%" stopColor={theme.bgMid} />
              <stop offset="100%" stopColor={theme.bgBot} />
            </linearGradient>
            <linearGradient id={`rim_${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={theme.rimTop} />
              <stop offset="52%" stopColor={theme.rimMid} />
              <stop offset="100%" stopColor={theme.rimBot} />
            </linearGradient>
            <radialGradient id={`halo_${uid}`} cx="0.60" cy="0.30" r="0.36">
              <stop offset="0%" stopColor={theme.halo} stopOpacity={isElite ? 0.34 : 0.44} />
              <stop offset="100%" stopColor={theme.halo} stopOpacity="0" />
            </radialGradient>
            <clipPath id={`shield_clip_${uid}`}>
              <path d={SHIELD_OUTER_PATH} />
            </clipPath>
          </defs>

          <path d={SHIELD_OUTER_PATH} fill={`url(#bg_${uid})`} />

          <g clipPath={`url(#shield_clip_${uid})`}>
            <polygon points="100,4 194,14 100,148" fill={theme.facet} fillOpacity={isElite ? 0.08 : 0.14} />
            <polygon points="6,198 100,148 100,276" fill={theme.facet} fillOpacity={isElite ? 0.06 : 0.1} />
            <rect x="0" y="0" width="200" height="280" fill={`url(#halo_${uid})`} />
            <polygon
              points="18,0 56,0 -10,180 -48,180"
              fill="#ffffff"
              fillOpacity={isElite ? 0.09 : 0.14}
            />
          </g>

          <path
            d={SHIELD_OUTER_PATH}
            fill="none"
            stroke={`url(#rim_${uid})`}
            strokeWidth="4.2"
            strokeLinejoin="round"
          />

          <path
            d={SHIELD_INNER_PATH}
            fill="none"
            stroke={theme.innerStroke}
            strokeOpacity="0.42"
            strokeWidth="1.1"
          />
        </svg>

        {/* Card Content Overlay */}
        <div className="relative z-10 flex h-full w-full flex-col px-[8.5%] pt-[9.5%] pb-[10.5%]">
          {theme.tierLabel && (
            <div className="absolute top-[4.4%] inset-x-0 text-center font-num text-[4.6cqi] font-extrabold tracking-[0.2em] opacity-85 leading-none">
              {theme.tierLabel}
            </div>
          )}

          {/* TOP: OVR + POS Stack & Club Jersey */}
          <div dir="ltr" className="flex flex-1 min-h-0 items-center justify-between gap-[1.5cqi] pt-[2cqi]">
            <div className="flex w-[28%] shrink-0 flex-col items-center justify-center leading-none">
              <span className="font-num text-[17cqi] font-black tracking-tighter leading-[0.92]">
                {player.ovr}
              </span>
              <span className="mt-[1.8cqi] font-num text-[7.2cqi] font-extrabold tracking-wide leading-none">
                {player.roleLabel}
              </span>
              <div
                className="mt-[2.2cqi] h-px w-[70%]"
                style={{ backgroundColor: theme.dividerColor }}
              />
            </div>

            <div className="relative flex flex-1 h-full items-center justify-center">
              <svg
                viewBox="0 0 112 96"
                className="w-[95%] max-h-[95%] drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)] transition-transform duration-200 group-hover:scale-105"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id={`kit_${uid}`}>
                    <path d="M12 24 L36 9 Q56 17 76 9 L100 24 L92 43 L80 37 L80 86 Q56 91 32 86 L32 37 L20 43 Z" />
                  </clipPath>
                  <linearGradient id={`kit_shade_${uid}`} x1="0" y1="0" x2="1" y2="0.4">
                    <stop offset="0%" stopColor="#000000" stopOpacity="0.18" />
                    <stop offset="32%" stopColor="#ffffff" stopOpacity="0.12" />
                    <stop offset="68%" stopColor="#ffffff" stopOpacity="0.02" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
                  </linearGradient>
                </defs>

                <path
                  d="M12 24 L36 9 Q56 17 76 9 L100 24 L92 43 L80 37 L80 86 Q56 91 32 86 L32 37 L20 43 Z"
                  fill={kit.primary}
                />

                <g clipPath={`url(#kit_${uid})`}>
                  {kit.pattern === 'sleeves' && (
                    <>
                      <polygon points="8,16 36,6 32,48 8,48" fill={sleeveColor} />
                      <polygon points="104,16 76,6 80,48 104,48" fill={sleeveColor} />
                    </>
                  )}
                  {kit.pattern === 'stripes' && (
                    <>
                      <rect x="35" y="6" width="8.5" height="86" fill={kit.secondary} />
                      <rect x="51.75" y="6" width="8.5" height="86" fill={kit.secondary} />
                      <rect x="68.5" y="6" width="8.5" height="86" fill={kit.secondary} />
                    </>
                  )}
                  {kit.pattern === 'halves' && (
                    <rect x="56" y="6" width="46" height="86" fill={kit.secondary} />
                  )}
                  {kit.pattern === 'band' && (
                    <>
                      <rect x="46" y="6" width="20" height="86" fill={kit.secondary} />
                      <rect x="44" y="6" width="2" height="86" fill={kit.trim} />
                      <rect x="66" y="6" width="2" height="86" fill={kit.trim} />
                    </>
                  )}
                  {kit.pattern === 'hoops' && (
                    <rect x="10" y="34" width="92" height="16" fill={kit.secondary} />
                  )}
                  {kit.pattern === 'sash' && (
                    <polygon points="18,86 42,86 92,16 68,16" fill={kit.secondary} fillOpacity="0.94" />
                  )}
                  <rect x="10" y="6" width="92" height="88" fill={`url(#kit_shade_${uid})`} />
                  <line x1="12" y1="24" x2="20" y2="43" stroke={kit.trim} strokeWidth="4.6" />
                  <line x1="100" y1="24" x2="92" y2="43" stroke={kit.trim} strokeWidth="4.6" />
                </g>

                <path
                  d="M12 24 L36 9 Q56 17 76 9 L100 24 L92 43 L80 37 L80 86 Q56 91 32 86 L32 37 L20 43 Z"
                  fill="none"
                  stroke={isLightHex(kit.primary) ? 'rgba(15,23,42,0.45)' : 'rgba(255,255,255,0.28)'}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />

                <path
                  d="M41 11 Q56 26 71 11"
                  fill="none"
                  stroke={kit.secondary}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path
                  d="M44 10 Q56 21 68 10"
                  fill="none"
                  stroke={kit.trim}
                  strokeWidth="1.4"
                />

                <text
                  x="56"
                  y="70"
                  textAnchor="middle"
                  fontSize="26"
                  fontWeight="900"
                  fill={numInk}
                  stroke={numOutline}
                  strokeWidth={numOutline !== 'none' ? '2.4' : '0'}
                  paintOrder="stroke"
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                >
                  {player.shirtNumber}
                </text>
              </svg>
            </div>
          </div>

          {/* NAME & CLEAN CLUB NAME (NO color swatch square!) */}
          <div className="mt-[1.4cqi] shrink-0">
            <div
              className="mx-auto mb-[1.6cqi] h-px w-[96%]"
              style={{
                background: `linear-gradient(90deg, transparent, ${theme.dividerColor}, transparent)`,
              }}
            />
            <div className="font-display truncate text-[8.4cqi] font-black leading-[1.18] tracking-tight">
              {player.nameAr}
            </div>
            <div className={`mt-[0.5cqi] truncate text-[5.4cqi] font-bold leading-tight ${theme.subInk}`}>
              {player.club}
            </div>
            <div
              className="mx-auto mt-[1.6cqi] h-px w-[92%]"
              style={{
                background: `linear-gradient(90deg, transparent, ${theme.dividerColor}, transparent)`,
              }}
            />
          </div>

          {/* 6-STAT GRID */}
          <div
            dir="ltr"
            className="mx-auto mt-[2.2cqi] grid w-[84%] shrink-0 grid-cols-2 items-center"
          >
            <div className="space-y-[1.2cqi] pr-[3.8cqi]">
              {leftStats.map((s) => (
                <div key={s.k} className="flex items-center justify-between font-num leading-none">
                  <span className="text-[6.8cqi] font-black">{s.v}</span>
                  <span className="text-[4.9cqi] font-bold tracking-tight opacity-75">{s.k}</span>
                </div>
              ))}
            </div>
            <div
              className="space-y-[1.2cqi] pl-[3.8cqi]"
              style={{ borderLeft: `1px solid ${theme.dividerColor}` }}
            >
              {rightStats.map((s) => (
                <div key={s.k} className="flex items-center justify-between font-num leading-none">
                  <span className="text-[6.8cqi] font-black">{s.v}</span>
                  <span className="text-[4.9cqi] font-bold tracking-tight opacity-75">{s.k}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Strip: Accurate Country Flag + Written League Name Text */}
          <div
            dir="ltr"
            className="mt-[3cqi] flex shrink-0 items-center justify-center gap-[3.5cqi]"
          >
            <CountryFlag
              code={player.nationCode}
              title={player.nation}
              className="w-[13.5cqi] h-[9cqi]"
            />
            <span className={`font-num text-[4.8cqi] font-extrabold tracking-tight truncate leading-none ${theme.subInk}`}>
              {player.league}
            </span>
          </div>
        </div>
      </div>

      {/* Live Chemistry Preview Beneath Card */}
      {chemHints.length > 0 && (
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-[10px] sm:text-[11px] leading-tight">
          {chemHints.map((h, i) => (
            <React.Fragment key={h.label}>
              {i > 0 && (
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
              )}
              <span className={h.color}>{h.label}</span>
            </React.Fragment>
          ))}
        </div>
      )}
    </button>
  );
};
