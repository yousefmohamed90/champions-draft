import React, { useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Globe,
  LogIn,
  Plus,
  Users,
} from 'lucide-react';
import type { DraftChallenge } from '../shared/types.ts';

interface LobbyScreenProps {
  challenges: DraftChallenge[];
  initialRoomCode: string;
  onStartLocal: (p1Name: string, p2Name: string, challengeId: string, turnSeconds: number) => void;
  onStartAI: (p1Name: string, challengeId: string, turnSeconds: number) => void;
  onCreateOnline: (playerName: string, challengeId: string, turnSeconds: number) => void;
  onJoinOnline: (roomCode: string, playerName: string) => void;
  onlineBusy: boolean;
  onlineError: string | null;
}

type LobbyMode = 'LOCAL' | 'SOLO_AI' | 'ONLINE_CREATE' | 'ONLINE_JOIN';

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  challenges,
  initialRoomCode,
  onStartLocal,
  onStartAI,
  onCreateOnline,
  onJoinOnline,
  onlineBusy,
  onlineError,
}) => {
  const [mode, setMode] = useState<LobbyMode>(initialRoomCode ? 'ONLINE_JOIN' : 'LOCAL');
  const [p1Name, setP1Name] = useState('المدرب الأول');
  const [p2Name, setP2Name] = useState('المدرب الثاني');
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [challengeId, setChallengeId] = useState(challenges[0]?.id ?? 'world_legends_11');
  const [turnSeconds, setTurnSeconds] = useState(30);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const n1 = p1Name.trim() || 'المدرب الأول';
    const n2 = p2Name.trim() || 'المدرب الثاني';

    if (mode === 'LOCAL') {
      onStartLocal(n1, n2, challengeId, turnSeconds);
    } else if (mode === 'SOLO_AI') {
      onStartAI(n1, challengeId, turnSeconds);
    } else if (mode === 'ONLINE_CREATE') {
      onCreateOnline(n1, challengeId, turnSeconds);
    } else {
      const cleanCode = roomCode.replace(/\D/g, '').slice(0, 6);
      if (cleanCode.length !== 6) {
        setFormError('أدخل كود غرفة مكون من 6 أرقام.');
        return;
      }
      onJoinOnline(cleanCode, n1);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10 space-y-8">
      {/* Compact Bright Stadium Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-[#14532D]/20 pitch-stripes shadow-[0_12px_32px_rgba(20,83,45,0.18)]">
        {/* Subtle White Chalk Pitch Markings */}
        <svg
          viewBox="0 0 800 220"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect x="20" y="16" width="760" height="188" fill="none" stroke="#ffffff" strokeWidth="2.5" />
          <line x1="400" y1="16" x2="400" y2="204" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="400" cy="110" r="50" fill="none" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="400" cy="110" r="4" fill="#ffffff" />
          <rect x="20" y="54" width="84" height="112" fill="none" stroke="#ffffff" strokeWidth="2.5" />
          <rect x="696" y="54" width="84" height="112" fill="none" stroke="#ffffff" strokeWidth="2.5" />
        </svg>

        <div className="relative z-10 px-6 py-8 sm:px-10 sm:py-11 text-center text-white">
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight drop-shadow-sm">
            درافت <span className="text-amber-300">الأبطال</span>
          </h1>
        </div>
      </section>

      {/* Main Match Setup Card */}
      <section className="rounded-2xl border border-[#D2E0D6] bg-white p-5 sm:p-7 shadow-[0_4px_20px_rgba(15,61,35,0.06)]">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border-b border-[#E3ECE6] pb-4">
          {[
            { id: 'LOCAL' as LobbyMode, label: 'محلي 1 ضد 1', icon: Users },
            { id: 'SOLO_AI' as LobbyMode, label: 'ضد الروبوت', icon: Bot },
            { id: 'ONLINE_CREATE' as LobbyMode, label: 'إنشاء غرفة', icon: Plus },
            { id: 'ONLINE_JOIN' as LobbyMode, label: 'دخول بالكود', icon: LogIn },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setFormError(null);
                }}
                className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                  active
                    ? 'border-[#15803D] bg-[#15803D] text-white shadow-sm'
                    : 'border-[#D2E0D6] bg-[#F4F8F5] text-[#4B6355] hover:border-[#15803D]/40 hover:text-[#0F2418]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#0F2418]">
                {mode === 'LOCAL' ? 'اسم المدرب الأول' : 'اسمك'}
              </label>
              <input
                type="text"
                maxLength={24}
                value={p1Name}
                onChange={(e) => setP1Name(e.target.value)}
                placeholder="مثال: أحمد"
                className="h-11 w-full rounded-xl border border-[#C6D8CC] bg-[#F7FAF8] px-3.5 text-sm text-[#0F2418] placeholder:text-[#7A9283] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>

            {mode === 'LOCAL' && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0F2418]">
                  اسم المدرب الثاني
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={p2Name}
                  onChange={(e) => setP2Name(e.target.value)}
                  placeholder="مثال: عمر"
                  className="h-11 w-full rounded-xl border border-[#C6D8CC] bg-[#F7FAF8] px-3.5 text-sm text-[#0F2418] placeholder:text-[#7A9283] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {mode === 'ONLINE_JOIN' && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0F2418]">
                  كود الغرفة (6 أرقام)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  dir="ltr"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="font-num h-11 w-full rounded-xl border border-[#C6D8CC] bg-[#F7FAF8] px-3.5 text-center text-base font-bold tracking-[0.25em] text-[#0F2418] placeholder:text-[#7A9283] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
            )}
          </div>

          {mode !== 'ONLINE_JOIN' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-[#0F2418]">
                  التحدي
                </label>
                <select
                  value={challengeId}
                  onChange={(e) => setChallengeId(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#C6D8CC] bg-[#F7FAF8] px-3.5 text-sm font-semibold text-[#0F2418] focus:border-[#15803D] focus:bg-white focus:outline-none"
                >
                  {challenges.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0F2418]">
                  وقت الدور
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[20, 30, 45].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setTurnSeconds(sec)}
                      className={`h-11 rounded-xl border font-num text-sm font-bold transition ${
                        turnSeconds === sec
                          ? 'border-[#D97706] bg-amber-50 text-[#B45309]'
                          : 'border-[#D2E0D6] bg-[#F4F8F5] text-[#4B6355] hover:border-[#15803D]/40'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {(formError || onlineError) && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700">
              {formError || onlineError}
            </div>
          )}

          <button
            type="submit"
            disabled={onlineBusy}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-6 text-base font-extrabold text-white shadow-[0_6px_16px_rgba(21,128,61,0.28)] hover:bg-[#166534] disabled:opacity-50 transition"
          >
            {mode === 'ONLINE_CREATE' ? (
              <>
                <Globe className="h-5 w-5" />
                <span>{onlineBusy ? 'جارٍ إنشاء الغرفة...' : 'إنشاء غرفة أونلاين'}</span>
              </>
            ) : mode === 'ONLINE_JOIN' ? (
              <>
                <LogIn className="h-5 w-5" />
                <span>{onlineBusy ? 'جارٍ الدخول...' : 'انضم للغرفة'}</span>
              </>
            ) : (
              <>
                <span>{mode === 'SOLO_AI' ? 'ابدأ ضد الروبوت' : 'ابدأ التحدي الآن'}</span>
                <ArrowLeft className="h-5 w-5" />
              </>
            )}
          </button>
        </form>
      </section>

      {/* How the match is decided — 3 clean crisp cards (NO "مطابقة دقيقة للمراكز") */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-extrabold text-[#0F2418]">
          كيف تحسم المباراة؟
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-[#D2E0D6] bg-white p-4 shadow-[0_2px_8px_rgba(15,61,35,0.04)]">
            <div className="font-num text-xs font-black text-[#15803D]">01</div>
            <h3 className="font-display mt-1 text-sm font-extrabold text-[#0F2418]">
              اختر تشكيلتك والمدرب
            </h3>
          </div>
          <div className="rounded-xl border border-[#D2E0D6] bg-white p-4 shadow-[0_2px_8px_rgba(15,61,35,0.04)]">
            <div className="font-num text-xs font-black text-[#B45309]">02</div>
            <h3 className="font-display mt-1 text-sm font-extrabold text-[#0F2418]">
              تناغم النادي والجنسية والدوري
            </h3>
          </div>
          <div className="rounded-xl border border-[#D2E0D6] bg-white p-4 shadow-[0_2px_8px_rgba(15,61,35,0.04)]">
            <div className="font-num text-xs font-black text-[#0284C7]">03</div>
            <h3 className="font-display mt-1 text-sm font-extrabold text-[#0F2418]">
              شوطان ومحاكاة وتعديلات
            </h3>
          </div>
        </div>
      </section>
    </div>
  );
};
