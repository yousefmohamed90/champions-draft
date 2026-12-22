import React from 'react';
import { ArrowLeft, Clock, Users } from 'lucide-react';
import type { SanitizedMatchState } from '../shared/types.ts';

interface PreRoundBriefScreenProps {
  state: SanitizedMatchState;
  onStart: () => void;
}

export const PreRoundBriefScreen: React.FC<PreRoundBriefScreenProps> = ({
  state,
  onStart,
}) => {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-120px)] max-w-xl items-center px-4 py-8">
      <div className="w-full overflow-hidden rounded-2xl border border-[#D2E0D6] bg-white shadow-[0_10px_28px_rgba(15,61,35,0.08)]">
        <div className="pitch-stripes px-6 py-5 text-center text-white">
          <h2 className="font-display text-2xl sm:text-3xl font-black">
            {state.challenge.title}
          </h2>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          <div dir="rtl" className="flex items-center justify-between gap-4 rounded-xl border border-[#D2E0D6] bg-[#F4F8F5] px-5 py-4">
            <div className="min-w-0 flex-1 text-center">
              <div className="text-[11px] font-bold text-[#4B6355]">المدرب الأول</div>
              <div className="font-display mt-0.5 truncate text-lg font-black text-[#15803D]">
                {state.players.p1.name}
              </div>
            </div>
            <div className="font-num text-sm font-black text-[#B45309]">VS</div>
            <div className="min-w-0 flex-1 text-center">
              <div className="text-[11px] font-bold text-[#4B6355]">المدرب الثاني</div>
              <div className="font-display mt-0.5 truncate text-lg font-black text-[#B45309]">
                {state.players.p2.name}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-3 rounded-xl border border-[#D2E0D6] bg-[#F7FAF8] px-4 py-3">
              <Users className="h-5 w-5 shrink-0 text-[#15803D]" />
              <div>
                <div className="text-[11px] font-semibold text-[#4B6355]">التشكيلة</div>
                <div className="font-num font-black text-[#0F2418]">{state.challenge.squadSize}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-[#D2E0D6] bg-[#F7FAF8] px-4 py-3">
              <Clock className="h-5 w-5 shrink-0 text-[#D97706]" />
              <div>
                <div className="text-[11px] font-semibold text-[#4B6355]">وقت الدور</div>
                <div className="font-num font-black text-[#0F2418]">{state.turnSeconds}s</div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-6 text-base font-extrabold text-white shadow-[0_6px_16px_rgba(21,128,61,0.28)] hover:bg-[#166534] transition"
          >
            <span>ابدأ الدرافت</span>
            <ArrowLeft className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
