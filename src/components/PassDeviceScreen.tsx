import React from 'react';
import { ArrowLeft, Shield } from 'lucide-react';

interface PassDeviceScreenProps {
  targetName: string;
  reason: string;
  onConfirm: () => void;
}

export const PassDeviceScreen: React.FC<PassDeviceScreenProps> = ({
  targetName,
  reason,
  onConfirm,
}) => {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-120px)] max-w-lg items-center px-4 py-8">
      <div className="w-full rounded-2xl border border-amber-300/70 bg-white p-8 text-center shadow-[0_10px_28px_rgba(15,61,35,0.08)]">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-[#B45309]">
          <Shield className="h-7 w-7" />
        </div>
        <div className="text-xs font-bold text-[#B45309]">تمرير الجهاز</div>
        <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-black text-[#0F2418]">
          دور {targetName}
        </h2>
        <p className="mt-2 text-sm text-[#4B6355]">{reason}</p>

        <button
          type="button"
          onClick={onConfirm}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-6 text-base font-extrabold text-white shadow-[0_6px_16px_rgba(21,128,61,0.28)] hover:bg-[#166534] transition"
        >
          <span>أنا {targetName} — جاهز</span>
          <ArrowLeft className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
};
