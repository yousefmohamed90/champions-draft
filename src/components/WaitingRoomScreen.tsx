import React, { useState } from 'react';
import { Check, Copy, Loader2, Share2 } from 'lucide-react';
import type { DraftChallenge } from '../shared/types.ts';

interface WaitingRoomScreenProps {
  roomCode: string;
  challenge: DraftChallenge;
  hostName: string;
  onCancel: () => void;
}

export const WaitingRoomScreen: React.FC<WaitingRoomScreenProps> = ({
  roomCode,
  challenge,
  hostName,
  onCancel,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const shareUrl = `${window.location.origin}?room=${roomCode}`;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore iframe clipboard restriction
    }
  };

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <section className="mx-auto flex min-h-[calc(100vh-120px)] max-w-lg items-center px-4 py-8">
      <div className="w-full rounded-2xl border border-[#D2E0D6] bg-white p-6 sm:p-8 text-center shadow-[0_8px_28px_rgba(15,61,35,0.08)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-[#15803D]">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>

        <h2 className="font-display text-2xl font-black text-[#0F2418]">
          في انتظار خصمك...
        </h2>
        <p className="mt-1.5 text-sm font-semibold text-[#4B6355]">
          {challenge.title} · {hostName}
        </p>

        <div className="mt-6 rounded-xl border border-[#15803D]/25 bg-[#F4F8F5] p-5">
          <div className="text-xs font-bold text-[#4B6355]">كود الغرفة</div>
          <div
            dir="ltr"
            className="font-num mt-1.5 text-4xl font-black tracking-[0.22em] text-[#15803D]"
          >
            {roomCode}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={copyCode}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-[#15803D] px-4 text-xs font-bold text-white hover:bg-[#166534] transition"
            >
              {copiedCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copiedCode ? 'تم النسخ' : 'نسخ الكود'}</span>
            </button>
            <button
              type="button"
              onClick={copyInviteLink}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-[#C6D8CC] bg-white px-4 text-xs font-bold text-[#0F2418] hover:bg-emerald-50 transition"
            >
              {copiedLink ? <Check className="h-4 w-4 text-[#15803D]" /> : <Share2 className="h-4 w-4" />}
              <span>{copiedLink ? 'تم نسخ الرابط' : 'نسخ رابط الدعوة'}</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-5 text-xs font-bold text-[#4B6355] hover:text-red-700 transition"
        >
          إلغاء الغرفة
        </button>
      </div>
    </section>
  );
};
