import React from 'react';

export type KitPattern =
  | 'solid'
  | 'stripes'
  | 'pinstripes'
  | 'band'
  | 'sash'
  | 'halves'
  | 'hoops'
  | 'sleeves'
  | 'collar_split';

export interface ClubBrand {
  primary: string;
  secondary: string;
  trim: string;
  sleeve?: string;
  pattern: KitPattern;
  code: string;
  shape: 'circle' | 'shield' | 'oval' | 'diamond' | 'hexagon';
}

export const CLUB_BRANDS: Record<string, ClubBrand> = {
  // === La Liga ===
  'ريال مدريد': {
    primary: '#f8fafc',
    secondary: '#c8a355',
    trim: '#1e1b4b',
    pattern: 'solid',
    code: 'RMA',
    shape: 'circle',
  },
  'برشلونة': {
    primary: '#004d98',
    secondary: '#a50044',
    trim: '#edbb00',
    pattern: 'stripes',
    code: 'FCB',
    shape: 'shield',
  },
  'أتلتيكو مدريد': {
    primary: '#cb3524',
    secondary: '#f8fafc',
    trim: '#1f3668',
    pattern: 'stripes',
    code: 'ATM',
    shape: 'shield',
  },
  'أتلتيك بيلباو': {
    primary: '#ee2523',
    secondary: '#f8fafc',
    trim: '#111827',
    pattern: 'stripes',
    code: 'ATH',
    shape: 'shield',
  },
  'ريال سوسيداد': {
    primary: '#0067b1',
    secondary: '#f8fafc',
    trim: '#0f172a',
    pattern: 'stripes',
    code: 'RSO',
    shape: 'circle',
  },
  'فياريال': {
    primary: '#ffe667',
    secondary: '#005187',
    trim: '#c8102e',
    pattern: 'solid',
    code: 'VIL',
    shape: 'shield',
  },
  'ريال بيتيس': {
    primary: '#0bb363',
    secondary: '#f8fafc',
    trim: '#d4af37',
    pattern: 'stripes',
    code: 'BET',
    shape: 'diamond',
  },
  'إشبيلية': {
    primary: '#f8fafc',
    secondary: '#d5001c',
    trim: '#d4af37',
    pattern: 'solid',
    code: 'SEV',
    shape: 'shield',
  },
  'فالنسيا': {
    primary: '#f8fafc',
    secondary: '#111827',
    trim: '#f97316',
    pattern: 'solid',
    code: 'VCF',
    shape: 'shield',
  },
  'خيتافي': {
    primary: '#005999',
    secondary: '#003a6b',
    trim: '#f8fafc',
    pattern: 'solid',
    code: 'GET',
    shape: 'circle',
  },
  'ليجانيس': {
    primary: '#1d4ed8',
    secondary: '#f8fafc',
    trim: '#d4af37',
    pattern: 'stripes',
    code: 'LEG',
    shape: 'circle',
  },
  'ديبورتيفو لا كورونيا': {
    primary: '#005aa9',
    secondary: '#f8fafc',
    trim: '#c8102e',
    pattern: 'stripes',
    code: 'DEP',
    shape: 'circle',
  },
  'جيرونا': {
    primary: '#cd2534',
    secondary: '#f8fafc',
    trim: '#111827',
    pattern: 'stripes',
    code: 'GIR',
    shape: 'circle',
  },
  'سيلتا فيغو': {
    primary: '#8ac3ee',
    secondary: '#f8fafc',
    trim: '#c8102e',
    pattern: 'solid',
    code: 'CEL',
    shape: 'shield',
  },

  // === Premier League ===
  'ليفربول': {
    primary: '#c8102e',
    secondary: '#00b2a9',
    trim: '#f6eb61',
    pattern: 'solid',
    code: 'LIV',
    shape: 'shield',
  },
  'مانشستر سيتي': {
    primary: '#6cabdd',
    secondary: '#1c2c5b',
    trim: '#f8fafc',
    pattern: 'solid',
    code: 'MCI',
    shape: 'circle',
  },
  'أرسنال': {
    primary: '#ef0107',
    secondary: '#f8fafc',
    trim: '#063672',
    sleeve: '#f8fafc',
    pattern: 'sleeves',
    code: 'ARS',
    shape: 'shield',
  },
  'تشيلسي': {
    primary: '#034694',
    secondary: '#f8fafc',
    trim: '#dba111',
    pattern: 'solid',
    code: 'CHE',
    shape: 'circle',
  },
  'مانشستر يونايتد': {
    primary: '#da291c',
    secondary: '#111827',
    trim: '#fbe122',
    pattern: 'solid',
    code: 'MUN',
    shape: 'shield',
  },
  'توتنهام': {
    primary: '#f8fafc',
    secondary: '#132257',
    trim: '#132257',
    pattern: 'solid',
    code: 'TOT',
    shape: 'shield',
  },
  'نيوكاسل': {
    primary: '#111827',
    secondary: '#f8fafc',
    trim: '#d4af37',
    pattern: 'stripes',
    code: 'NEW',
    shape: 'shield',
  },
  'أستون فيلا': {
    primary: '#670e36',
    secondary: '#95bfe5',
    trim: '#fee505',
    sleeve: '#95bfe5',
    pattern: 'sleeves',
    code: 'AVL',
    shape: 'shield',
  },
  'وست هام': {
    primary: '#7a263a',
    secondary: '#1bb1e7',
    trim: '#f3d459',
    sleeve: '#1bb1e7',
    pattern: 'sleeves',
    code: 'WHU',
    shape: 'shield',
  },
  'إيفرتون': {
    primary: '#003399',
    secondary: '#f8fafc',
    trim: '#facc15',
    pattern: 'solid',
    code: 'EVE',
    shape: 'shield',
  },
  'فولهام': {
    primary: '#f8fafc',
    secondary: '#111827',
    trim: '#cc0000',
    pattern: 'solid',
    code: 'FUL',
    shape: 'shield',
  },
  'بورنموث': {
    primary: '#da291c',
    secondary: '#111827',
    trim: '#f8fafc',
    pattern: 'stripes',
    code: 'BOU',
    shape: 'shield',
  },
  'نوتنغهام فورست': {
    primary: '#dd0000',
    secondary: '#f8fafc',
    trim: '#991b1b',
    pattern: 'solid',
    code: 'NFO',
    shape: 'shield',
  },
  'سندرلاند': {
    primary: '#eb172b',
    secondary: '#f8fafc',
    trim: '#111827',
    pattern: 'stripes',
    code: 'SUN',
    shape: 'shield',
  },
  'برايتون': {
    primary: '#0057b8',
    secondary: '#f8fafc',
    trim: '#ffcd00',
    pattern: 'stripes',
    code: 'BHA',
    shape: 'circle',
  },

  // === Serie A ===
  'ميلان': {
    primary: '#fb090b',
    secondary: '#111827',
    trim: '#f8fafc',
    pattern: 'stripes',
    code: 'ACM',
    shape: 'oval',
  },
  'إنتر ميلان': {
    primary: '#010e80',
    secondary: '#0f172a',
    trim: '#d4af37',
    pattern: 'stripes',
    code: 'INT',
    shape: 'circle',
  },
  'يوفنتوس': {
    primary: '#f8fafc',
    secondary: '#111827',
    trim: '#94a3b8',
    pattern: 'stripes',
    code: 'JUV',
    shape: 'shield',
  },
  'نابولي': {
    primary: '#12a0d7',
    secondary: '#003c82',
    trim: '#f8fafc',
    pattern: 'solid',
    code: 'NAP',
    shape: 'circle',
  },
  'روما': {
    primary: '#8e1f2f',
    secondary: '#f0bc42',
    trim: '#f8fafc',
    pattern: 'solid',
    code: 'ASR',
    shape: 'shield',
  },
  'أتالانتا': {
    primary: '#1e71b8',
    secondary: '#111827',
    trim: '#d4af37',
    pattern: 'stripes',
    code: 'ATA',
    shape: 'oval',
  },
  'فيورنتينا': {
    primary: '#482e92',
    secondary: '#f8fafc',
    trim: '#e11d48',
    pattern: 'solid',
    code: 'FIO',
    shape: 'diamond',
  },
  'بولونيا': {
    primary: '#9f1d28',
    secondary: '#1a2f48',
    trim: '#f8fafc',
    pattern: 'halves',
    code: 'BOL',
    shape: 'oval',
  },
  'أودينيزي': {
    primary: '#f8fafc',
    secondary: '#111827',
    trim: '#d4af37',
    pattern: 'stripes',
    code: 'UDI',
    shape: 'circle',
  },
  'كومو': {
    primary: '#0047ab',
    secondary: '#f8fafc',
    trim: '#38bdf8',
    pattern: 'solid',
    code: 'COM',
    shape: 'shield',
  },
  'لاتسيو': {
    primary: '#87d8f7',
    secondary: '#f8fafc',
    trim: '#13294b',
    pattern: 'solid',
    code: 'LAZ',
    shape: 'shield',
  },
  'تورينو': {
    primary: '#8a1e03',
    secondary: '#f8fafc',
    trim: '#f0bc42',
    pattern: 'solid',
    code: 'TOR',
    shape: 'shield',
  },

  // === Bundesliga ===
  'بايرن ميونخ': {
    primary: '#dc052d',
    secondary: '#0066b2',
    trim: '#f8fafc',
    pattern: 'solid',
    code: 'FCB',
    shape: 'circle',
  },
  'باير ليفركوزن': {
    primary: '#111827',
    secondary: '#e32221',
    trim: '#f8fafc',
    pattern: 'sash',
    code: 'B04',
    shape: 'circle',
  },
  'بوروسيا دورتموند': {
    primary: '#fde100',
    secondary: '#111827',
    trim: '#111827',
    pattern: 'solid',
    code: 'BVB',
    shape: 'circle',
  },
  'لايبزيج': {
    primary: '#f8fafc',
    secondary: '#dd0741',
    trim: '#001f47',
    pattern: 'solid',
    code: 'RBL',
    shape: 'shield',
  },
  'شتوتغارت': {
    primary: '#f8fafc',
    secondary: '#e32219',
    trim: '#111827',
    pattern: 'hoops',
    code: 'VFB',
    shape: 'shield',
  },

  // === Ligue 1 ===
  'باريس سان جيرمان': {
    primary: '#004170',
    secondary: '#da291c',
    trim: '#f8fafc',
    pattern: 'band',
    code: 'PSG',
    shape: 'circle',
  },
  'موناكو': {
    primary: '#e51b22',
    secondary: '#f8fafc',
    trim: '#c9a24b',
    pattern: 'sash',
    code: 'ASM',
    shape: 'shield',
  },
  'ليون': {
    primary: '#f8fafc',
    secondary: '#1c3e93',
    trim: '#da291c',
    pattern: 'band',
    code: 'OL',
    shape: 'shield',
  },
  'مارسيليا': {
    primary: '#f8fafc',
    secondary: '#2faee0',
    trim: '#c8a355',
    pattern: 'solid',
    code: 'OM',
    shape: 'hexagon',
  },
  'نيس': {
    primary: '#c8102e',
    secondary: '#111827',
    trim: '#f8fafc',
    pattern: 'stripes',
    code: 'OGCN',
    shape: 'shield',
  },
  'سانت إتيان': {
    primary: '#008c45',
    secondary: '#f8fafc',
    trim: '#d4af37',
    pattern: 'solid',
    code: 'ASSE',
    shape: 'shield',
  },
};

export function getClubBrand(club: string): ClubBrand {
  return (
    CLUB_BRANDS[club] ?? {
      primary: '#1e293b',
      secondary: '#64748b',
      trim: '#f8fafc',
      pattern: 'solid',
      code: 'FC',
      shape: 'shield',
    }
  );
}

/**
 * Crisp accurate flags for ALL 47 nations (exact stripes, cantons, crosses & emblems)
 */
export const CountryFlag: React.FC<{ code: string; title: string; className?: string }> = ({
  code,
  title,
  className = 'w-6 h-4',
}) => {
  const wrap = `${className} rounded-[2px] border border-black/25 shadow-sm overflow-hidden shrink-0`;

  switch (code) {
    // === Vertical Tricolors ===
    case 'FRA':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="10" height="20" fill="#002395" />
          <rect x="10" width="10" height="20" fill="#ffffff" />
          <rect x="20" width="10" height="20" fill="#ed2939" />
        </svg>
      );
    case 'ITA':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="10" height="20" fill="#009246" />
          <rect x="10" width="10" height="20" fill="#ffffff" />
          <rect x="20" width="10" height="20" fill="#ce2b37" />
        </svg>
      );
    case 'BEL':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="10" height="20" fill="#111111" />
          <rect x="10" width="10" height="20" fill="#fdda24" />
          <rect x="20" width="10" height="20" fill="#ef3340" />
        </svg>
      );
    case 'NGA':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="10" height="20" fill="#008751" />
          <rect x="10" width="10" height="20" fill="#ffffff" />
          <rect x="20" width="10" height="20" fill="#008751" />
        </svg>
      );
    case 'CIV':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="10" height="20" fill="#f77f00" />
          <rect x="10" width="10" height="20" fill="#ffffff" />
          <rect x="20" width="10" height="20" fill="#009e60" />
        </svg>
      );
    case 'GUI':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="10" height="20" fill="#ce1126" />
          <rect x="10" width="10" height="20" fill="#fcd116" />
          <rect x="20" width="10" height="20" fill="#009460" />
        </svg>
      );
    case 'SEN':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="10" height="20" fill="#00853f" />
          <rect x="10" width="10" height="20" fill="#fdef42" />
          <rect x="20" width="10" height="20" fill="#e31b23" />
          <polygon points="15,6.8 15.9,9.2 18.4,9.2 16.4,10.7 17.1,13.1 15,11.6 12.9,13.1 13.6,10.7 11.6,9.2 14.1,9.2" fill="#00853f" />
        </svg>
      );
    case 'CMR':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="10" height="20" fill="#007a5e" />
          <rect x="10" width="10" height="20" fill="#ce1126" />
          <rect x="20" width="10" height="20" fill="#fcd116" />
          <polygon points="15,6.8 15.9,9.2 18.4,9.2 16.4,10.7 17.1,13.1 15,11.6 12.9,13.1 13.6,10.7 11.6,9.2 14.1,9.2" fill="#fcd116" />
        </svg>
      );
    case 'POR':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="12" height="20" fill="#006600" />
          <rect x="12" width="18" height="20" fill="#ff0000" />
          <circle cx="12" cy="10" r="4.2" fill="#ffcc00" stroke="#996600" strokeWidth="0.6" />
          <rect x="10.4" y="8.2" width="3.2" height="3.6" rx="0.6" fill="#ffffff" stroke="#ff0000" strokeWidth="0.8" />
        </svg>
      );
    case 'CAN':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="7.5" height="20" fill="#ff0000" />
          <rect x="7.5" width="15" height="20" fill="#ffffff" />
          <rect x="22.5" width="7.5" height="20" fill="#ff0000" />
          <path d="M15 4.5 L16.2 8 L18.5 7.4 L17.6 10.5 L19.5 11.3 L16.4 13 L15.6 15.5 H14.4 L13.6 13 L10.5 11.3 L12.4 10.5 L11.5 7.4 L13.8 8 Z" fill="#ff0000" />
        </svg>
      );
    case 'ALG':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="15" height="20" fill="#006233" />
          <rect x="15" width="15" height="20" fill="#ffffff" />
          <path
            d="M17.8 6.4 A4.8 4.8 0 1 0 17.8 13.6 A3.9 3.9 0 1 1 17.8 6.4 Z"
            fill="#d21034"
          />
          <polygon points="18.1,8.1 18.7,9.5 20.2,9.5 19,10.4 19.4,11.9 18.1,11 16.8,11.9 17.2,10.4 16,9.5 17.5,9.5" fill="#d21034" />
        </svg>
      );

    // === Horizontal Tricolors & Halves ===
    case 'GER':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#000000" />
          <rect y="6.67" width="30" height="6.67" fill="#dd0000" />
          <rect y="13.34" width="30" height="6.67" fill="#ffce00" />
        </svg>
      );
    case 'NED':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#ae1c28" />
          <rect y="6.67" width="30" height="6.67" fill="#ffffff" />
          <rect y="13.34" width="30" height="6.67" fill="#21468b" />
        </svg>
      );
    case 'AUT':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#ed2939" />
          <rect y="6.67" width="30" height="6.67" fill="#ffffff" />
          <rect y="13.34" width="30" height="6.67" fill="#ed2939" />
        </svg>
      );
    case 'HUN':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#ce2939" />
          <rect y="6.67" width="30" height="6.67" fill="#ffffff" />
          <rect y="13.34" width="30" height="6.67" fill="#477050" />
        </svg>
      );
    case 'ARM':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#d90012" />
          <rect y="6.67" width="30" height="6.67" fill="#0033a0" />
          <rect y="13.34" width="30" height="6.67" fill="#f2a800" />
        </svg>
      );
    case 'BUL':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#ffffff" />
          <rect y="6.67" width="30" height="6.67" fill="#00966e" />
          <rect y="13.34" width="30" height="6.67" fill="#d62612" />
        </svg>
      );
    case 'RUS':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#ffffff" />
          <rect y="6.67" width="30" height="6.67" fill="#0039a6" />
          <rect y="13.34" width="30" height="6.67" fill="#d52b1e" />
        </svg>
      );
    case 'POL':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="10" fill="#ffffff" />
          <rect y="10" width="30" height="10" fill="#dc143c" />
        </svg>
      );
    case 'UKR':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="10" fill="#005bbb" />
          <rect y="10" width="30" height="10" fill="#ffd500" />
        </svg>
      );
    case 'ESP':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="5" fill="#aa151b" />
          <rect y="5" width="30" height="10" fill="#f1bf00" />
          <rect y="15" width="30" height="5" fill="#aa151b" />
          {/* Simplified coat of arms */}
          <rect x="6.5" y="7.5" width="4" height="5" rx="1" fill="#aa151b" stroke="#854d0e" strokeWidth="0.6" />
          <circle cx="8.5" cy="9.7" r="1.2" fill="#f1bf00" />
        </svg>
      );
    case 'ARG':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#74acdf" />
          <rect y="6.67" width="30" height="6.67" fill="#ffffff" />
          <rect y="13.34" width="30" height="6.67" fill="#74acdf" />
          {/* Sun of May */}
          <circle cx="15" cy="10" r="2.2" fill="#f6b40e" stroke="#b45309" strokeWidth="0.5" />
        </svg>
      );
    case 'EGY':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#ce1126" />
          <rect y="6.67" width="30" height="6.67" fill="#ffffff" />
          <rect y="13.34" width="30" height="6.67" fill="#000000" />
          {/* Golden Eagle of Saladin */}
          <path d="M15 7.7 L16.9 9.5 L16 12.2 H14 L13.1 9.5 Z" fill="#c09300" />
        </svg>
      );
    case 'COL':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="10" fill="#fcd116" />
          <rect y="10" width="30" height="5" fill="#003893" />
          <rect y="15" width="30" height="5" fill="#ce1126" />
        </svg>
      );
    case 'ECU':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="10" fill="#ffd100" />
          <rect y="10" width="30" height="5" fill="#034ea2" />
          <rect y="15" width="30" height="5" fill="#ed1c24" />
          <ellipse cx="15" cy="10" rx="2.4" ry="3" fill="#034ea2" stroke="#ffd100" strokeWidth="0.6" />
        </svg>
      );
    case 'GHA':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#ce1126" />
          <rect y="6.67" width="30" height="6.67" fill="#fcd116" />
          <rect y="13.34" width="30" height="6.67" fill="#006b3f" />
          <polygon points="15,7.2 15.8,9.3 18,9.3 16.2,10.6 16.9,12.7 15,11.4 13.1,12.7 13.8,10.6 12,9.3 14.2,9.3" fill="#000000" />
        </svg>
      );
    case 'CRO':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#ff0000" />
          <rect y="6.67" width="30" height="6.67" fill="#ffffff" />
          <rect y="13.34" width="30" height="6.67" fill="#171796" />
          <rect x="12.5" y="7" width="5" height="6" fill="#ff0000" stroke="#ffffff" strokeWidth="0.4" />
          <rect x="12.5" y="7" width="2.5" height="2" fill="#ffffff" />
          <rect x="15" y="9" width="2.5" height="2" fill="#ffffff" />
          <rect x="12.5" y="11" width="2.5" height="2" fill="#ffffff" />
        </svg>
      );
    case 'SRB':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#c6363c" />
          <rect y="6.67" width="30" height="6.67" fill="#0c4076" />
          <rect y="13.34" width="30" height="6.67" fill="#ffffff" />
          <rect x="7.5" y="6.5" width="4.4" height="6.4" rx="1.2" fill="#c6363c" stroke="#facc15" strokeWidth="0.7" />
        </svg>
      );
    case 'SVK':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#ffffff" />
          <rect y="6.67" width="30" height="6.67" fill="#0b4ea2" />
          <rect y="13.34" width="30" height="6.67" fill="#ee1c25" />
          <path d="M7 6 H12 V11.5 C12 13.5 9.5 14.5 9.5 14.5 C9.5 14.5 7 13.5 7 11.5 Z" fill="#ee1c25" stroke="#ffffff" strokeWidth="0.7" />
          <rect x="9" y="7.5" width="1" height="4.5" fill="#ffffff" />
        </svg>
      );
    case 'SVN':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#ffffff" />
          <rect y="6.67" width="30" height="6.67" fill="#005ce6" />
          <rect y="13.34" width="30" height="6.67" fill="#ff0000" />
          <path d="M6.5 4.8 H10.5 V8.8 C10.5 10.5 8.5 11.4 8.5 11.4 C8.5 11.4 6.5 10.5 6.5 8.8 Z" fill="#005ce6" stroke="#ff0000" strokeWidth="0.7" />
        </svg>
      );
    case 'CZE':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="10" fill="#ffffff" />
          <rect y="10" width="30" height="10" fill="#d7141a" />
          <polygon points="0,0 15,10 0,20" fill="#11457e" />
        </svg>
      );
    case 'WAL':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="10" fill="#ffffff" />
          <rect y="10" width="30" height="10" fill="#00ab39" />
          {/* Stylized red Welsh dragon */}
          <path d="M8 12 L12 6.5 L16 8 L19 6 L22 9 L20 13.5 L16 12 L13 14.5 Z" fill="#d30731" />
        </svg>
      );

    // === Cross Flags ===
    case 'ENG':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#ffffff" />
          <rect x="12.5" width="5" height="20" fill="#ce1124" />
          <rect y="7.5" width="30" height="5" fill="#ce1124" />
        </svg>
      );
    case 'GEO':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#ffffff" />
          <rect x="13" width="4" height="20" fill="#ff0000" />
          <rect y="8" width="30" height="4" fill="#ff0000" />
          {[
            [6.5, 4],
            [23.5, 4],
            [6.5, 16],
            [23.5, 16],
          ].map(([cx, cy], i) => (
            <g key={i} fill="#ff0000">
              <rect x={cx - 0.7} y={cy - 2} width="1.4" height="4" />
              <rect x={cx - 2} y={cy - 0.7} width="4" height="1.4" />
            </g>
          ))}
        </svg>
      );
    case 'SUI':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#ff0000" />
          <rect x="12.7" y="4" width="4.6" height="12" fill="#ffffff" />
          <rect x="9" y="7.7" width="12" height="4.6" fill="#ffffff" />
        </svg>
      );
    case 'DEN':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#c60c30" />
          <rect x="9.5" width="3.5" height="20" fill="#ffffff" />
          <rect y="8.25" width="30" height="3.5" fill="#ffffff" />
        </svg>
      );
    case 'SWE':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#006aa7" />
          <rect x="9.5" width="3.6" height="20" fill="#fecc00" />
          <rect y="8.2" width="30" height="3.6" fill="#fecc00" />
        </svg>
      );
    case 'FIN':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#ffffff" />
          <rect x="9" width="4.2" height="20" fill="#003580" />
          <rect y="7.9" width="30" height="4.2" fill="#003580" />
        </svg>
      );
    case 'NOR':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#ba0c2f" />
          <rect x="8.5" width="5" height="20" fill="#ffffff" />
          <rect y="7.5" width="30" height="5" fill="#ffffff" />
          <rect x="9.75" width="2.5" height="20" fill="#00205b" />
          <rect y="8.75" width="30" height="2.5" fill="#00205b" />
        </svg>
      );
    case 'SCO':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#005eb8" />
          <line x1="0" y1="0" x2="30" y2="20" stroke="#ffffff" strokeWidth="3.6" />
          <line x1="30" y1="0" x2="0" y2="20" stroke="#ffffff" strokeWidth="3.6" />
        </svg>
      );

    // === Iconic Symbols & Cantons ===
    case 'BRA':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#009c3b" />
          <polygon points="15,2.2 27.2,10 15,17.8 2.8,10" fill="#ffdf00" />
          <circle cx="15" cy="10" r="4.3" fill="#002776" />
          <path d="M10.9 9.5 Q15 8.5 19.2 10.8" fill="none" stroke="#ffffff" strokeWidth="0.9" />
        </svg>
      );
    case 'MAR':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#c1272d" />
          <polygon
            points="15,5 16.2,8.7 20,8.7 16.9,11 18.1,14.6 15,12.4 11.9,14.6 13.1,11 10,8.7 13.8,8.7"
            fill="none"
            stroke="#006233"
            strokeWidth="1.2"
          />
        </svg>
      );
    case 'TUR':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#e30a17" />
          <circle cx="12.5" cy="10" r="4.8" fill="#ffffff" />
          <circle cx="13.8" cy="10" r="3.9" fill="#e30a17" />
          <polygon points="19,7.6 19.6,9.3 21.4,9.3 19.9,10.3 20.5,12 19,11 17.5,12 18.1,10.3 16.6,9.3 18.4,9.3" fill="#ffffff" />
        </svg>
      );
    case 'JPN':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#ffffff" />
          <circle cx="15" cy="10" r="5.5" fill="#bc002d" />
        </svg>
      );
    case 'KOR':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#ffffff" />
          <circle cx="15" cy="10" r="4.6" fill="#cd2e3a" />
          <path d="M10.4 10 A4.6 4.6 0 0 0 19.6 10 A2.3 2.3 0 0 1 15 10 A2.3 2.3 0 0 0 10.4 10 Z" fill="#0047a0" />
          <g stroke="#111111" strokeWidth="1.1">
            <line x1="6" y1="6.5" x2="8.6" y2="4" />
            <line x1="21.4" y1="4" x2="24" y2="6.5" />
            <line x1="6" y1="13.5" x2="8.6" y2="16" />
            <line x1="21.4" y1="16" x2="24" y2="13.5" />
          </g>
        </svg>
      );
    case 'USA':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#ffffff" />
          {[0, 4, 8, 12, 16].map((y) => (
            <rect key={y} y={y} width="30" height="2.2" fill="#b22234" />
          ))}
          <rect width="13" height="10.5" fill="#3c3b6e" />
          {[
            [2.5, 2.5],
            [6.5, 2.5],
            [10.5, 2.5],
            [4.5, 5.2],
            [8.5, 5.2],
            [2.5, 8],
            [6.5, 8],
            [10.5, 8],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="0.8" fill="#ffffff" />
          ))}
        </svg>
      );
    case 'URU':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#ffffff" />
          {[2.2, 6.6, 11, 15.4].map((y) => (
            <rect key={y} y={y} width="30" height="2.2" fill="#0038a8" />
          ))}
          <rect width="11" height="11" fill="#ffffff" />
          <circle cx="5.5" cy="5.5" r="2.7" fill="#fcd116" stroke="#b45309" strokeWidth="0.6" />
        </svg>
      );
    case 'CHI':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="10" fill="#ffffff" />
          <rect y="10" width="30" height="10" fill="#d52b1e" />
          <rect width="10" height="10" fill="#0039a6" />
          <polygon points="5,2.2 5.7,4.2 7.8,4.2 6.1,5.4 6.8,7.4 5,6.2 3.2,7.4 3.9,5.4 2.2,4.2 4.3,4.2" fill="#ffffff" />
        </svg>
      );
    case 'GRE':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#0d5eaf" />
          {[2.2, 6.6, 11, 15.4].map((y) => (
            <rect key={y} y={y} width="30" height="2.2" fill="#ffffff" />
          ))}
          <rect width="11" height="11" fill="#0d5eaf" />
          <rect x="4.4" width="2.2" height="11" fill="#ffffff" />
          <rect y="4.4" width="11" height="2.2" fill="#ffffff" />
        </svg>
      );
    case 'BIH':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#002395" />
          <polygon points="8,0 24,0 24,20" fill="#fecb00" />
          <line x1="6.5" y1="1.5" x2="22" y2="18.5" stroke="#ffffff" strokeWidth="1.6" strokeDasharray="1.8 1.5" />
        </svg>
      );
    case 'GAM':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.5" fill="#ce1126" />
          <rect y="6.5" width="30" height="1.2" fill="#ffffff" />
          <rect y="7.7" width="30" height="4.6" fill="#0c1c8c" />
          <rect y="12.3" width="30" height="1.2" fill="#ffffff" />
          <rect y="13.5" width="30" height="6.5" fill="#3a7728" />
        </svg>
      );
    case 'VEN':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="6.67" fill="#ffcc00" />
          <rect y="6.67" width="30" height="6.67" fill="#00247d" />
          <rect y="13.34" width="30" height="6.67" fill="#cf142b" />
          <path d="M10.5 11 Q15 7.6 19.5 11" fill="none" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="1.2 1.2" />
        </svg>
      );
    case 'BFA':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="10" fill="#ef2b2d" />
          <rect y="10" width="30" height="10" fill="#009e49" />
          <polygon points="15,6.8 15.9,9.3 18.5,9.3 16.4,10.8 17.2,13.2 15,11.7 12.8,13.2 13.6,10.8 11.5,9.3 14.1,9.3" fill="#fcd116" />
        </svg>
      );
    case 'PAN':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="15" height="10" fill="#ffffff" />
          <rect x="15" width="15" height="10" fill="#da121a" />
          <rect y="10" width="15" height="10" fill="#072357" />
          <rect x="15" y="10" width="15" height="10" fill="#ffffff" />
          <circle cx="7.5" cy="5" r="2" fill="#072357" />
          <circle cx="22.5" cy="15" r="2" fill="#da121a" />
        </svg>
      );
    case 'CAF':
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="5" fill="#003082" />
          <rect y="5" width="30" height="5" fill="#ffffff" />
          <rect y="10" width="30" height="5" fill="#289728" />
          <rect y="15" width="30" height="5" fill="#ffce00" />
          <rect x="12.5" width="5" height="20" fill="#d21034" />
          <circle cx="5" cy="2.5" r="1.4" fill="#ffce00" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 30 20" className={wrap} aria-label={title}>
          <rect width="30" height="20" fill="#334155" />
          <text x="15" y="13" textAnchor="middle" fontSize="8" fontWeight="800" fill="#f8fafc" fontFamily="monospace">
            {code}
          </text>
        </svg>
      );
  }
};

/**
 * Clean FIFA-style emblems for the Top 5 European leagues
 */
export const LeagueBadge: React.FC<{ league: string; className?: string }> = ({
  league,
  className = 'w-5 h-5',
}) => {
  switch (league) {
    case 'Premier League':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-label="Premier League">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#38003c" stroke="#f8fafc" strokeWidth="1.2" strokeOpacity="0.4" />
          {/* Minimalist crown */}
          <path d="M9 22 L7 12 L12.5 15.5 L16 9 L19.5 15.5 L25 12 L23 22 Z" fill="#ffffff" />
          <rect x="10" y="23.5" width="12" height="2" rx="1" fill="#00ff85" />
        </svg>
      );
    case 'La Liga':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-label="La Liga">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#ff4b44" stroke="#f8fafc" strokeWidth="1.2" strokeOpacity="0.4" />
          <path d="M9 9 L12.5 9 L12.5 21.5 L18 21.5 L16.5 24 L9 24 Z" fill="#ffffff" />
          <path d="M16 9 L19.5 9 L19.5 21.5 L25 21.5 L23.5 24 L16 24 Z" fill="#ffffff" opacity="0.92" />
        </svg>
      );
    case 'Serie A':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-label="Serie A">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#024494" stroke="#38bdf8" strokeWidth="1.2" strokeOpacity="0.6" />
          <path d="M16 6 L23.5 24 H19.2 L17.6 19.5 H14.4 L12.8 24 H8.5 Z" fill="#00e5ff" />
          <polygon points="16,12 17.1,16.5 14.9,16.5" fill="#024494" />
        </svg>
      );
    case 'Bundesliga':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-label="Bundesliga">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#d20515" stroke="#f8fafc" strokeWidth="1.2" strokeOpacity="0.4" />
          <circle cx="19" cy="10.5" r="2.2" fill="#ffffff" />
          <path d="M10 19 L17 13 L21.5 17.5 L17 22 L23.5 25" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="11" cy="23.5" r="2.3" fill="#ffffff" />
        </svg>
      );
    case 'Ligue 1':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-label="Ligue 1">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#091c3e" stroke="#2f80ed" strokeWidth="1.2" strokeOpacity="0.6" />
          <path d="M12.5 12 L16.5 8 H20 V24 H15.5 V12.8 L12.5 15 Z" fill="#f8fafc" />
          <circle cx="23.2" cy="22" r="2.2" fill="#38bdf8" />
        </svg>
      );
    default:
      return null;
  }
};

export function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 > 175;
}
