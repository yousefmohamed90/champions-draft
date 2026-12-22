import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Flag,
  Home,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import type { MatchPhase } from '../shared/types.ts';
import { usePWAInstall } from '../lib/usePWAInstall.ts';

interface HeaderProps {
  phase: MatchPhase;
  roomCode: string | null;
  muted: boolean;
  isSocketDisconnected: boolean;
  onToggleMute: () => void;
  onEndMatch: () => void;
  onGoHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  phase,
  roomCode,
  muted,
  isSocketDisconnected,
  onToggleMute,
  onEndMatch,
  onGoHome,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [copied, setCopied] = useState(false);
  const [showIosTip, setShowIosTip] = useState(false);

  const isInActiveMatch =
    phase === 'PRE_ROUND_BRIEF' ||
    phase === 'PASS_DEVICE' ||
    phase === 'PLAYING' ||
    phase === 'MANAGER_DRAFT' ||
    phase === 'LINEUP_SETUP' ||
    phase === 'SIMULATING_H1' ||
    phase === 'HALFTIME_ADJUST' ||
    phase === 'SIMULATING_H2';

  const handleCopyRoom = async () => {
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in some iframe contexts
    }
  };

  const handleInstallClick = async () => {
    if (isIOS && !isInstallable) {
      setShowIosTip((prev) => !prev);
      return;
    }
    await install();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#14532D]/15 bg-white/90 backdrop-blur-md shadow-[0_1px_8px_rgba(15,61,35,0.06)]">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-2 px-3 sm:px-5">
        {/* Redesigned Football Crest & Ball Logo */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-right shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          aria-label="العودة للرئيسية"
        >
          <svg
            viewBox="0 0 40 40"
            className="h-9 w-9 shrink-0 drop-shadow-[0_2px_4px_rgba(20,83,45,0.22)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cd_crest" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#16A34A" />
                <stop offset="55%" stopColor="#15803D" />
                <stop offset="100%" stopColor="#14532D" />
              </linearGradient>
              <linearGradient id="cd_rim" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            {/* Shield */}
            <path
              d="M20 2.5 L34 7 V20.5 C34 28.5 27.6 34.4 20 37.5 C12.4 34.4 6 28.5 6 20.5 V7 Z"
              fill="url(#cd_crest)"
              stroke="url(#cd_rim)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Inner Gold Arch Accent */}
            <path
              d="M9.5 10.2 L20 6.8 L30.5 10.2"
              fill="none"
              stroke="#FEF08A"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            {/* Crisp Classic Football */}
            <circle cx="20" cy="19.5" r="8.2" fill="#FFFFFF" stroke="#0F2418" strokeWidth="1.1" />
            <polygon points="20,14.8 23.4,17.2 22.1,21.2 17.9,21.2 16.6,17.2" fill="#0F2418" />
            <line x1="20" y1="14.8" x2="20" y2="11.4" stroke="#0F2418" strokeWidth="1.1" />
            <line x1="23.4" y1="17.2" x2="26.8" y2="15.8" stroke="#0F2418" strokeWidth="1.1" />
            <line x1="22.1" y1="21.2" x2="25.2" y2="24.2" stroke="#0F2418" strokeWidth="1.1" />
            <line x1="17.9" y1="21.2" x2="14.8" y2="24.2" stroke="#0F2418" strokeWidth="1.1" />
            <line x1="16.6" y1="17.2" x2="13.2" y2="15.8" stroke="#0F2418" strokeWidth="1.1" />
            {/* Gold Crown Star */}
            <polygon points="20,28.8 21.1,31.2 23.7,31.4 21.7,33 22.3,35.4 20,34.1 17.7,35.4 18.3,33 16.3,31.4 18.9,31.2" fill="#FBBF24" />
          </svg>
          <span className="font-display text-base sm:text-lg font-black tracking-tight text-[#0F2418]">
            درافت <span className="text-[#15803D]">الأبطال</span>
          </span>
        </button>

        {/* Online Room Code (only when active online) */}
        {roomCode && (
          <button
            type="button"
            onClick={handleCopyRoom}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-emerald-600/25 bg-emerald-50 px-2.5 text-xs font-bold text-[#14532D] hover:bg-emerald-100 transition shrink-0 whitespace-nowrap"
            title="نسخ كود الغرفة"
          >
            {isSocketDisconnected && <WifiOff className="h-3.5 w-3.5 text-amber-600" />}
            <span className="hidden sm:inline text-[#4B6355] font-medium">كود:</span>
            <span className="font-num font-extrabold tracking-widest">{roomCode}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-700" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#4B6355]" />
            )}
          </button>
        )}

        {/* Minimal Action Controls (NO Content Library) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!isInstalled && (isInstallable || isIOS) && (
            <div className="relative">
              <button
                type="button"
                onClick={handleInstallClick}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-emerald-700/25 bg-emerald-50 px-2.5 text-xs font-bold text-[#14532D] hover:bg-emerald-100 transition whitespace-nowrap"
                title="تثبيت التطبيق"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden md:inline">تثبيت</span>
              </button>
              {showIosTip && (
                <div className="absolute left-0 top-11 w-60 rounded-lg border border-[#D2E0D6] bg-white p-3 text-xs text-[#0F2418] shadow-xl">
                  لتثبيت التطبيق على iPhone اضغط زر <strong>مشاركة</strong> ثم اختر{' '}
                  <strong>إضافة إلى الشاشة الرئيسية</strong>.
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D2E0D6] bg-[#F4F8F5] text-[#4B6355] hover:text-[#0F2418] hover:bg-emerald-50 transition"
            title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
            aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          >
            {muted ? <VolumeX className="h-4 w-4 text-amber-600" /> : <Volume2 className="h-4 w-4" />}
          </button>

          {isInActiveMatch && (
            <button
              type="button"
              onClick={onEndMatch}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 sm:px-3 text-xs font-bold text-red-700 hover:bg-red-100 transition whitespace-nowrap"
              title="إنهاء المباراة"
            >
              <Flag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">إنهاء</span>
            </button>
          )}

          {phase !== 'LOBBY' && (
            <button
              type="button"
              onClick={onGoHome}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D2E0D6] bg-[#F4F8F5] text-[#4B6355] hover:text-[#0F2418] hover:bg-emerald-50 transition"
              title="الرئيسية"
              aria-label="العودة إلى الرئيسية"
            >
              <Home className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
