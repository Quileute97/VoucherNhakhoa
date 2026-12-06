import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import {
  Gift,
  Sparkles,
  Copy,
  Check,
  QrCode,
  Share2,
  CheckCircle2,
  ArrowRight,
  X,
  Link2,
} from 'lucide-react';
import { useOneHub } from '../../../context/OneHubContext.jsx';
import OneHubLogo from './OneHubLogo.jsx';

export function Voucher500kCelebrationModal({ onNavigate }) {
  const {
    activeVoucher,
    showVoucherCelebration,
    dismissVoucherCelebration,
  } = useOneHub();

  const [displayAmount, setDisplayAmount] = useState(0);

  // Fire multi-wave celebration confetti & animate 0 -> 500.000đ counter when opened
  useEffect(() => {
    if (!showVoucherCelebration) return undefined;

    setDisplayAmount(0);
    const duration = 700;
    const target = 500000;
    const startTime = performance.now();
    let rafId;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayAmount(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    // Multi-wave golden & coral fireworks
    const colors = ['#FFD700', '#F5D78E', '#FF5722', '#14B8A6', '#FFFFFF'];
    try {
      confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.58 },
        colors,
      });
      const t1 = setTimeout(() => {
        confetti({
          particleCount: 55,
          angle: 60,
          spread: 60,
          origin: { x: 0.08, y: 0.65 },
          colors,
        });
        confetti({
          particleCount: 55,
          angle: 120,
          spread: 60,
          origin: { x: 0.92, y: 0.65 },
          colors,
        });
      }, 240);

      const onKey = (e) => {
        if (e.key === 'Escape') dismissVoucherCelebration();
      };
      document.addEventListener('keydown', onKey);

      return () => {
        cancelAnimationFrame(rafId);
        clearTimeout(t1);
        document.removeEventListener('keydown', onKey);
      };
    } catch {
      return () => cancelAnimationFrame(rafId);
    }
  }, [showVoucherCelebration, dismissVoucherCelebration]);

  if (!showVoucherCelebration) return null;

  const inviterCode = activeVoucher?.inviterRef || 'TMG500K';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chúc mừng nhận Voucher giảm 500.000 đồng"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
    >
      <div
        onClick={dismissVoucherCelebration}
        className="absolute inset-0"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-3xl overflow-hidden border border-[#cfb06c]/50 bg-gradient-to-b from-[#131B2E] via-[#0D1322] to-[#080C15] p-6 sm:p-8 text-center shadow-[0_25px_80px_-10px_rgba(245,215,142,0.35)]">
        {/* Ambient golden glow */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 size-64 rounded-full bg-gradient-to-r from-[#FF5722]/30 via-[#cfb06c]/35 to-teal-400/25 blur-3xl"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={dismissVoucherCelebration}
          aria-label="Đóng thông báo ưu đãi"
          className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white outline-none transition-colors"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <div className="relative space-y-4">
          <div className="mx-auto size-16 rounded-2xl bg-gradient-to-tr from-[#cfb06c] via-[#f7e7b4] to-[#FF7849] p-0.5 shadow-xl">
            <div className="w-full h-full rounded-[14px] bg-[#0B111E] flex items-center justify-center">
              <Gift className="size-8 text-[#f5d78e] animate-bounce" aria-hidden="true" />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#cfb06c]/40 bg-[#cfb06c]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#f5d78e]">
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span>Kích hoạt ưu đãi lời mời thành công</span>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-300">
              Chúc mừng! Bạn được tặng ngay Voucher giảm giá
            </p>
            <p className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[#fff3cc] via-[#f5d78e] to-[#FF7849] bg-clip-text text-transparent tabular-nums py-1">
              -{displayAmount.toLocaleString('vi-VN')} đồng
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Mã quà tặng kích hoạt:</span>
              <span className="font-mono font-bold text-[#f5d78e] bg-white/10 px-2.5 py-0.5 rounded-md">
                #{inviterCode}
              </span>
            </div>
            <div className="flex items-start gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Đã lưu tự động ưu đãi <strong>Giảm 500.000 đồng</strong> kèm đặc quyền khám &amp; tư vấn 0đ trên phiên truy cập của bạn.
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                dismissVoucherCelebration();
                if (onNavigate) onNavigate('booking', { ref: inviterCode });
              }}
              className="flex-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FF5722] to-[#F4511E] hover:brightness-110 px-6 py-3 text-sm font-bold text-white shadow-xl transition-all"
            >
              <span>Đặt lịch dùng ngay 500.000đ</span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={dismissVoucherCelebration}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-5 py-3 text-xs sm:text-sm font-semibold text-slate-200 transition-colors"
            >
              Giữ Voucher &amp; Xem trang chủ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HeroVoucher500kCard() {
  const { user, activeRefCode, claimVoucher500k } = useOneHub();
  const [copied, setCopied] = useState(false);

  const inviteCode = (
    user?.referralCode ||
    activeRefCode ||
    'TMG500K'
  ).toUpperCase();

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://toanmygroup.vn';

  const inviteUrl = `${origin}/?voucher=500k&ref=${encodeURIComponent(inviteCode)}`;

  const handleCopyInvite = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleShareInvite = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Tặng bạn Voucher giảm 500.000 đồng tại Toàn Mỹ Group',
          text: 'Nhấn vào link mời hoặc quét mã QR để nhận ngay ưu đãi giảm 500.000 đồng trên Toàn Mỹ Group!',
          url: inviteUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopyInvite();
  };

  const handleTriggerInviteLink = (e) => {
    e.preventDefault();
    claimVoucher500k(inviteCode);
  };

  return (
    <div className="glass-panel-glow rounded-3xl p-4 sm:p-5 space-y-4">
      {/* ==================== LUXURY VIP 500.000Đ VOUCHER TICKET ==================== */}
      <div className="relative rounded-2xl overflow-hidden border border-[#cfb06c]/45 bg-gradient-to-br from-[#0f1626] via-[#131d33] to-[#090d16] shadow-[0_20px_50px_-15px_rgba(207,176,108,0.28)]">
        {/* Top metallic gold-coral accent bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#FF5722] via-[#f5d78e] to-teal-400" />

        {/* Subtle ambient light */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(245,215,142,0.12),transparent_45%),radial-gradient(circle_at_85%_80%,rgba(255,87,34,0.12),transparent_45%)]"
          aria-hidden="true"
        />

        <div className="relative flex flex-col sm:flex-row items-stretch">
          {/* Left Main Voucher Body */}
          <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              {/* Brand & VIP Tag */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <OneHubLogo variant="light" size={28} />
                  <div className="min-w-0">
                    <span className="block text-xs font-extrabold tracking-tight text-white uppercase truncate">
                      Toàn Mỹ Group
                    </span>
                    <span className="block text-[10px] text-slate-400 truncate">
                      VIP Ecosystem Gift Pass
                    </span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#e4c987] via-[#f7e7b4] to-[#caa050] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-950 shrink-0 shadow-sm">
                  <Sparkles className="size-3" aria-hidden="true" />
                  <span>Ưu đãi VIP</span>
                </span>
              </div>

              {/* 500.000đ Value Headline */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#f5d78e]">
                  Thẻ Voucher Quà Tặng Đặc Quyền
                </p>
                <div className="mt-1 flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl sm:text-[34px] font-extrabold tracking-tight bg-gradient-to-r from-white via-[#fff2cc] to-[#f5d78e] bg-clip-text text-transparent tabular-nums leading-none">
                    500.000đ
                  </span>
                  <span className="rounded-md bg-[#FF5722]/20 border border-[#FF5722]/40 px-2 py-0.5 text-[11px] font-bold text-[#FF7849]">
                    GIẢM TRỰC TIẾP
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                  Tặng ngay <strong>500.000 đồng</strong> cho khách hàng quét mã QR hoặc mở qua đường dẫn lời mời bên dưới.
                </p>
              </div>

              {/* Dual Highlights */}
              <div className="space-y-1.5 pt-0.5 text-xs text-slate-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 text-teal-400 shrink-0" aria-hidden="true" />
                  <span>Áp dụng đặt lịch trên toàn hệ sinh thái Toàn Mỹ Group</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 text-[#f5d78e] shrink-0" aria-hidden="true" />
                  <span>Kèm đặc quyền Khám tổng quát &amp; Chụp CT 3D 0đ</span>
                </div>
              </div>
            </div>

            {/* Ticket Footer Serial */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-400">
                Mã mời:{' '}
                <strong className="font-mono text-[#f5d78e]">#{inviteCode}</strong>
              </span>
              <span className="text-emerald-300 font-semibold">● Đang có hiệu lực</span>
            </div>
          </div>

          {/* Perforation Tear Divider */}
          <div className="relative hidden sm:flex flex-col items-center justify-between py-2">
            <div className="size-5 rounded-full bg-[#0B111E] -mt-4 border-b border-[#cfb06c]/30" />
            <div className="w-px flex-1 border-r border-dashed border-[#cfb06c]/35 my-1.5" />
            <div className="size-5 rounded-full bg-[#0B111E] -mb-4 border-t border-[#cfb06c]/30" />
          </div>

          {/* Right QR Code Stub */}
          <div className="sm:w-[178px] p-5 bg-black/35 border-t sm:border-t-0 sm:border-l border-white/10 flex flex-col items-center justify-center text-center gap-2.5 shrink-0">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#f5d78e] font-bold">
              Quét nhận 500K
            </span>

            <button
              type="button"
              onClick={handleTriggerInviteLink}
              title="Bấm hoặc quét mã QR để nhận ưu đãi giảm 500.000 đồng"
              className="p-2.5 bg-white rounded-2xl border-2 border-[#cfb06c]/50 shadow-xl hover:scale-[1.03] transition-transform cursor-pointer outline-none"
            >
              <QRCodeSVG
                value={inviteUrl}
                size={116}
                level="M"
                includeMargin={false}
              />
            </button>

            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-300">
              <QrCode className="size-3" aria-hidden="true" />
              <span>Quét QR bằng Camera</span>
            </span>
          </div>
        </div>
      </div>

      {/* ==================== INVITE LINK BAR ("KÈM LINK MỜI") ==================== */}
      <div className="rounded-2xl border border-white/15 bg-black/45 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-white inline-flex items-center gap-1.5">
            <Link2 className="size-3.5 text-[#FF7849]" aria-hidden="true" />
            <span>Link mời nhận Voucher giảm 500.000 đồng</span>
          </span>
          <button
            type="button"
            onClick={handleTriggerInviteLink}
            className="text-[11px] font-bold text-[#f5d78e] hover:text-white underline shrink-0"
          >
            Nhấn nhận ngay →
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <a
            href={inviteUrl}
            onClick={handleTriggerInviteLink}
            title="Nhấn vào link mời để kích hoạt hiệu ứng giảm 500.000 đồng"
            className="flex-1 min-w-0 h-10 rounded-xl border border-white/15 bg-[#090D14] hover:border-[#cfb06c]/50 px-3 flex items-center text-xs font-mono text-teal-300 hover:text-white truncate transition-colors"
          >
            <span className="truncate">{inviteUrl}</span>
          </a>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyInvite}
              className="flex-1 sm:flex-initial inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-slate-200 px-3.5 text-xs font-bold text-slate-950 transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Đã sao chép</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5" aria-hidden="true" />
                  <span>Sao chép link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShareInvite}
              aria-label="Chia sẻ link mời"
              title="Chia sẻ link mời bạn bè"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
            >
              <Share2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
