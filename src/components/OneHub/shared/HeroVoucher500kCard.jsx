import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import {
  Gift,
  Sparkles,
  Copy,
  Check,
  QrCode,
  Barcode,
  Share2,
  Download,
  Loader2,
  CheckCircle2,
  ArrowRight,
  X,
  Link2,
  Phone,
  User,
  Calendar,
  ExternalLink,
  Building2,
} from 'lucide-react';
import { useOneHub } from '../../../context/OneHubContext.jsx';
import { createUnifiedBooking } from '../../../services/onehubService.js';
import { getCanonicalOrigin, CRM_ORIGIN, SITE_DOMAIN } from '../../../config/siteConfig.js';
import {
  captureVoucherPng,
  getMobileEnv,
  triggerBlobDownload,
  MobileVoucherSaveModal,
} from '../../../utils/voucherExport.jsx';
import HumanCard from '../../HumanCard.jsx';

export function Voucher500kCelebrationModal({ onNavigate }) {
  const {
    user,
    businesses,
    activeVoucher,
    showVoucherCelebration,
    dismissVoucherCelebration,
    refreshEcosystem,
  } = useOneHub();

  const [displayAmount, setDisplayAmount] = useState(0);

  const tomorrowIso = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  })();

  const [quickForm, setQuickForm] = useState({
    name: '',
    phone: '',
    businessId: 'biz-hh-dental',
    serviceId: '',
    appointmentDate: tomorrowIso,
    appointmentTime: '09:30',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [bookedResult, setBookedResult] = useState(null);

  useEffect(() => {
    if (user) {
      setQuickForm((prev) => ({
        ...prev,
        name: prev.name || user.fullName || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  // Pre-select target partner from invite link if specified
  useEffect(() => {
    if (!showVoucherCelebration) return;
    if (activeVoucher?.targetBusinessSlug) {
      const matched = businesses.find(
        (b) =>
          b.slug === activeVoucher.targetBusinessSlug ||
          b.id === activeVoucher.targetBusinessSlug
      );
      if (matched) {
        setQuickForm((prev) => ({
          ...prev,
          businessId: matched.id,
          serviceId: '',
        }));
      }
    }
  }, [showVoucherCelebration, activeVoucher?.targetBusinessSlug, businesses]);

  // Fire multi-wave celebration confetti & animate 0 -> 500.000đ counter when opened
  useEffect(() => {
    if (!showVoucherCelebration) return undefined;

    setBookedResult(null);
    setFormError('');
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
  const selectedBiz =
    businesses.find((b) => b.id === quickForm.businessId) || businesses[0];
  const partnerServices = selectedBiz?.services || [];
  const chosenService = quickForm.serviceId
    ? partnerServices.find((s) => s.id === quickForm.serviceId) || null
    : null;

  const handleQuickBookSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');

    const cleanName = quickForm.name.trim();
    const digits = quickForm.phone.replace(/\D/g, '');
    if (!cleanName) {
      setFormError('Vui lòng nhập họ và tên của bạn.');
      return;
    }
    if (digits.length < 9 || digits.length > 11) {
      setFormError('Vui lòng nhập số điện thoại hợp lệ (9–11 chữ số).');
      return;
    }

    setSubmitting(true);
    const res = await createUnifiedBooking({
      businessId: selectedBiz?.id || 'biz-hh-dental',
      serviceId: chosenService?.id || null,
      serviceName: chosenService?.name || '',
      customerUser: user,
      customerName: cleanName,
      customerPhone: quickForm.phone.trim(),
      customerEmail: user?.email || '',
      appointmentDate: quickForm.appointmentDate || tomorrowIso,
      appointmentTime: quickForm.appointmentTime || '09:30',
      notes: `Đặt hẹn trực tiếp từ link mời Voucher 500.000đ (#${inviterCode})`,
      referralCode: inviterCode,
      voucherAmount: 500000,
    });
    setSubmitting(false);

    if (!res.success) {
      setFormError(res.error || 'Không thể gửi lịch hẹn. Vui lòng thử lại.');
      return;
    }

    setBookedResult(res);
    refreshEcosystem();
    try {
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    } catch {
      // Ignore
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chúc mừng nhận Voucher giảm 500.000 đồng"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={dismissVoucherCelebration}
        className="fixed inset-0"
        aria-hidden="true"
      />

      <div className="relative z-10 my-auto w-full max-w-lg rounded-3xl overflow-hidden border border-[#cfb06c]/50 bg-gradient-to-b from-[#131B2E] via-[#0D1322] to-[#080C15] p-5 sm:p-7 text-center shadow-[0_25px_80px_-10px_rgba(245,215,142,0.35)]">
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

        {bookedResult ? (
          /* ---------- ĐẶT HẸN THÀNH CÔNG -> ĐÃ ĐỒNG BỘ CRM ---------- */
          <div className="relative space-y-4 py-2">
            <div className="mx-auto size-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300">
              <CheckCircle2 className="size-8" aria-hidden="true" />
            </div>

            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-0.5 text-xs font-bold text-emerald-300">
                Đã đồng bộ trực tiếp về Toàn Mỹ CRM
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                Đặt hẹn &amp; Giữ Voucher 500.000đ thành công!
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Bộ phận Lễ tân đã nhận được lịch hẹn của <strong>{quickForm.name}</strong> trên hệ thống CRM.
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-black/45 p-4 text-left space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Mã phiếu hẹn:</span>
                <span className="font-mono font-bold text-sm text-[#f5d78e]">
                  {bookedResult.bookingCode}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Đơn vị &amp; Dịch vụ:</span>
                <span className="font-semibold text-white text-right truncate max-w-[62%]">
                  {selectedBiz?.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Thời gian hẹn:</span>
                <span className="font-mono text-slate-200">
                  {quickForm.appointmentTime} · {quickForm.appointmentDate}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Ưu đãi đính kèm:</span>
                <span className="font-bold text-emerald-300">
                  Giảm 500.000đ (#{inviterCode})
                </span>
              </div>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={dismissVoucherCelebration}
                className="flex-1 inline-flex min-h-11 items-center justify-center rounded-full bg-white hover:bg-slate-200 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors"
              >
                Hoàn tất &amp; Khám phá tiếp
              </button>
              <a
                href={CRM_ORIGIN}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-teal-500/35 bg-teal-500/15 hover:bg-teal-500/25 px-4 py-2.5 text-xs font-semibold text-teal-200 transition-colors"
              >
                <span>Kiểm tra trên CRM</span>
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : (
          /* ---------- HIỆU ỨNG GIẢM 500K + FORM ĐẶT HẸN NHANH 1 BƯỚC ---------- */
          <div className="relative space-y-3.5">
            <div className="mx-auto size-13 rounded-2xl bg-gradient-to-tr from-[#cfb06c] via-[#f7e7b4] to-[#FF7849] p-0.5 shadow-xl w-14 h-14">
              <div className="w-full h-full rounded-[14px] bg-[#0B111E] flex items-center justify-center">
                <Gift className="size-7 text-[#f5d78e] animate-bounce" aria-hidden="true" />
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#cfb06c]/40 bg-[#cfb06c]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#f5d78e]">
              <Sparkles className="size-3" aria-hidden="true" />
              <span>Kích hoạt ưu đãi #{inviterCode}</span>
            </div>

            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-300">
                Chúc mừng! Bạn được tặng ngay Voucher giảm giá
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#fff2cc] tabular-nums py-0.5">
                -{displayAmount.toLocaleString('vi-VN')} đồng
              </p>
            </div>

            {/* Form Đặt Hẹn Nhanh đẩy thẳng về https://crm-toanmygroup.cloud/ */}
            <form
              onSubmit={handleQuickBookSubmit}
              className="rounded-2xl border border-white/15 bg-black/40 p-4 text-left space-y-3"
            >
              <p className="text-xs font-bold text-white flex items-center justify-between">
                <span>Điền thông tin giữ lịch &amp; nhận ngay 500.000đ:</span>
                <span className="text-[11px] font-normal text-teal-300">Đồng bộ CRM tức thì</span>
              </p>

              {formError && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-950/70 px-3 py-2 text-xs text-rose-200">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    required
                    value={quickForm.name}
                    onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                    placeholder="Họ và tên *"
                    className="w-full h-10 rounded-xl border border-white/15 bg-[#090D14] pl-8 pr-3 text-base sm:text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                  />
                </div>

                <div className="relative">
                  <Phone
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="tel"
                    required
                    value={quickForm.phone}
                    onChange={(e) => setQuickForm({ ...quickForm, phone: e.target.value })}
                    placeholder="Số điện thoại *"
                    className="w-full h-10 rounded-xl border border-white/15 bg-[#090D14] pl-8 pr-3 text-base sm:text-xs text-white tabular-nums placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={quickForm.businessId}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, businessId: e.target.value, serviceId: '' })
                  }
                  aria-label="Chọn Đối tác kinh doanh"
                  className="h-10 rounded-xl border border-white/15 bg-[#090D14] px-3 text-xs text-white outline-none focus:border-[#FF5722]"
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id} className="bg-[#090D14] text-white">
                      {b.name}
                    </option>
                  ))}
                </select>

                <select
                  value={quickForm.serviceId}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, serviceId: e.target.value })
                  }
                  aria-label="Chọn Gói dịch vụ (có thể bỏ trống)"
                  className="h-10 rounded-xl border border-white/15 bg-[#090D14] px-3 text-xs text-white outline-none focus:border-[#FF5722]"
                >
                  <option value="" className="bg-[#090D14] text-slate-300">
                    Gói dịch vụ (Có thể bỏ trống)
                  </option>
                  {partnerServices.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#090D14] text-white">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="relative">
                  <input
                    type="date"
                    min={tomorrowIso}
                    value={quickForm.appointmentDate}
                    onChange={(e) =>
                      setQuickForm({ ...quickForm, appointmentDate: e.target.value })
                    }
                    aria-label="Ngày hẹn"
                    className="w-full h-10 rounded-xl border border-white/15 bg-[#090D14] px-2.5 text-xs text-white outline-none focus:border-[#FF5722]"
                  />
                </div>

                <select
                  value={quickForm.appointmentTime}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, appointmentTime: e.target.value })
                  }
                  aria-label="Giờ hẹn"
                  className="h-10 rounded-xl border border-white/15 bg-[#090D14] px-2.5 text-xs text-white outline-none focus:border-[#FF5722]"
                >
                  {['08:30', '09:30', '10:30', '14:00', '15:30', '17:30', '19:00'].map((t) => (
                    <option key={t} value={t} className="bg-[#090D14] text-white">
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5722] to-[#F4511E] hover:brightness-110 disabled:opacity-60 px-5 py-2.5 text-sm font-bold text-white shadow-xl transition-all"
              >
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Calendar className="size-4 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {submitting
                    ? 'Đang đẩy lịch hẹn về CRM...'
                    : 'Xác nhận Đặt hẹn & Nhận giảm 500.000đ'}
                </span>
              </button>
            </form>

            <div className="flex items-center justify-between gap-2 text-xs pt-0.5 px-1">
              <button
                type="button"
                onClick={() => {
                  dismissVoucherCelebration();
                  if (onNavigate) {
                    onNavigate('booking', {
                      ref: inviterCode,
                      business: selectedBiz?.slug || '',
                    });
                  }
                }}
                className="font-semibold text-[#f5d78e] hover:text-white underline"
              >
                Mở trang Đặt lịch chi tiết →
              </button>

              <button
                type="button"
                onClick={dismissVoucherCelebration}
                className="text-slate-400 hover:text-white"
              >
                Để sau, xem trang chủ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const CARD_SWATCHES = [
  { id: 'ivory', title: 'Ivory Classic', cls: 'bg-[#F7F5F0] text-slate-950' },
  { id: 'terracotta', title: 'Terracotta Orange', cls: 'bg-[#E84D2B] text-white' },
  { id: 'white', title: 'Studio White', cls: 'bg-white text-slate-950' },
  { id: 'dark', title: 'Matte Obsidian', cls: 'bg-[#16181F] text-white border border-white/20' },
  {
    id: 'gold',
    title: 'Luxury Gold',
    cls: 'bg-gradient-to-tr from-[#1C1813] to-[#CFB06C] text-[#F6E3B4] border border-[#CFB06C]/40',
  },
];

function getPartnerVoucherHighlights(partner) {
  if (!partner) {
    return {
      branchLabel: 'TOÀN MỸ GROUP · ONETOUCH',
      voucherLabel: 'VOUCHER GIẢM 500.000Đ',
      discountLine: 'ÁP DỤNG TOÀN HỆ SINH THÁI ĐA DOANH NGHIỆP',
    };
  }

  if (partner.slug === 'new-hair-salon') {
    return {
      branchLabel: 'NEW HAIR SALON · MM2 TRƯỜNG SƠN, Q.10',
      voucherLabel: 'VOUCHER GIẢM 500.000Đ',
      discountLine: 'LÀM TÓC & TƯ VẤN ĐÀO TẠO HỌC VIÊN 0Đ',
    };
  }

  if (partner.slug === 'hh-dental') {
    return {
      branchLabel: 'NHA KHOA TOÀN MỸ · QUẬN 10',
      voucherLabel: 'VOUCHER GIẢM 500.000Đ',
      discountLine: 'MIỄN PHÍ KHÁM & CHỤP CT 3D 0Đ',
    };
  }

  return {
    branchLabel: `${String(partner.name || 'ONETOUCH').toUpperCase()} · ${String(partner.district || partner.city || 'TP.HCM').toUpperCase()}`,
    voucherLabel: 'VOUCHER GIẢM 500.000Đ',
    discountLine: String(partner.tagline || 'ƯU ĐÃI ĐẶT LỊCH ONETOUCH').toUpperCase(),
  };
}

export default function HeroVoucher500kCard() {
  const { user, businesses, activeRefCode, claimVoucher500k } = useOneHub();
  const [selectedPartnerSlug, setSelectedPartnerSlug] = useState('all');
  const [selectedStyle, setSelectedStyle] = useState('ivory');
  const [codeType, setCodeType] = useState('qr');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [mobileExportData, setMobileExportData] = useState(null);
  const ticketRef = useRef(null);

  const selectedPartner =
    selectedPartnerSlug !== 'all'
      ? businesses.find((b) => b.slug === selectedPartnerSlug) || null
      : null;

  const voucherCopy = getPartnerVoucherHighlights(selectedPartner);

  const inviteCode = (
    user?.referralCode ||
    activeRefCode ||
    'TMG500K'
  ).toUpperCase();

  const origin = getCanonicalOrigin();

  const inviteUrl = selectedPartner
    ? `${origin}/?voucher=500k&ref=${encodeURIComponent(inviteCode)}&business=${encodeURIComponent(selectedPartner.slug)}`
    : `${origin}/?voucher=500k&ref=${encodeURIComponent(inviteCode)}`;

  const shortDisplayUrl = selectedPartner
    ? `${SITE_DOMAIN}/?ref=${inviteCode}&business=${selectedPartner.slug}`
    : `${SITE_DOMAIN}/?voucher=500k&ref=${inviteCode}`;

  const handleCopyInvite = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleShareInvite = async () => {
    const targetName = selectedPartner ? selectedPartner.name : 'Toàn Mỹ Group · OneTouch';
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Tặng bạn Voucher giảm 500.000 đồng tại ${targetName}`,
          text: `Nhấn vào link mời hoặc quét mã QR để nhận ngay ưu đãi giảm 500.000 đồng tại ${targetName}!`,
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
    claimVoucher500k(inviteCode, selectedPartner?.slug || '');
  };

  const handleDownloadTicket = async () => {
    if (!ticketRef.current || downloading) return;
    setDownloading(true);
    try {
      const slugTag = selectedPartner ? `_${selectedPartner.slug}` : '';
      const fileName = `Voucher_500K${slugTag}_${inviteCode}.png`;
      const exported = await captureVoucherPng(ticketRef.current, fileName);
      const { isMobile, isIOS, isInAppWebView } = getMobileEnv();
      if (isMobile) {
        if (!isIOS && !isInAppWebView) {
          triggerBlobDownload(exported.blob, fileName);
        }
        setMobileExportData(exported);
      } else {
        triggerBlobDownload(exported.blob, fileName);
      }
    } catch (err) {
      console.error('Lỗi tải thẻ Voucher 500K:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="glass-panel-glow rounded-3xl p-4 sm:p-5 space-y-4">
      <MobileVoucherSaveModal
        exportData={mobileExportData}
        onClose={() => setMobileExportData(null)}
      />

      {/* ==================== CHỌN ĐỐI TÁC MUỐN GIỚI THIỆU ==================== */}
      <div className="rounded-2xl border border-white/10 bg-black/35 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-white inline-flex items-center gap-1.5">
            <Building2 className="size-3.5 text-teal-300 shrink-0" aria-hidden="true" />
            <span>Chọn Đối tác muốn giới thiệu</span>
          </span>
          <span className="text-[11px] text-slate-400 truncate">
            {selectedPartner ? selectedPartner.name : 'Tất cả đối tác OneTouch'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-clean pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedPartnerSlug('all')}
            className={`h-8 shrink-0 rounded-full px-3 text-xs font-semibold whitespace-nowrap outline-none transition-all ${
              selectedPartnerSlug === 'all'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
          >
            Toàn hệ sinh thái
          </button>

          {businesses.map((biz) => {
            const active = selectedPartnerSlug === biz.slug;
            return (
              <button
                key={biz.id}
                type="button"
                onClick={() => setSelectedPartnerSlug(biz.slug)}
                className={`h-8 shrink-0 rounded-full px-3 text-xs font-semibold whitespace-nowrap outline-none transition-all ${
                  active
                    ? 'bg-[#FF5722] text-white shadow-sm'
                    : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
                }`}
              >
                {biz.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== THẺ VOUCHER CHUẨN PHONG CÁCH /TAO-VOUCHER (1HUMAN) ==================== */}
      <div className="space-y-3.5">
        <div
          onClick={handleTriggerInviteLink}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleTriggerInviteLink(e);
          }}
          title="Nhấn vào thẻ để kích hoạt ưu đãi 500.000đ"
          className="cursor-pointer"
        >
          <HumanCard
            ref={ticketRef}
            partnerId={inviteCode}
            branchName={voucherCopy.branchLabel}
            voucherName={voucherCopy.voucherLabel}
            discount={voucherCopy.discountLine}
            url={shortDisplayUrl}
            qrValue={inviteUrl}
            theme={selectedStyle}
            codeType={codeType}
            brandMark="1T"
            subtitlePrefix="OneTouch ·"
          />
        </div>

        {/* 5 Swatches màu sắc + Chuyển đổi QR / Barcode chuẩn /tao-voucher */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2">
            {CARD_SWATCHES.map((sw) => (
              <button
                key={sw.id}
                type="button"
                onClick={() => setSelectedStyle(sw.id)}
                title={sw.title}
                className={`size-8 rounded-full font-black text-[10px] italic flex items-center justify-center transition-all ${sw.cls} ${
                  selectedStyle === sw.id
                    ? 'ring-2 ring-[#FF5722] ring-offset-2 ring-offset-[#090D14] scale-110 shadow-lg'
                    : 'opacity-80 hover:opacity-100 hover:scale-105'
                }`}
              >
                1T.
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 bg-black/45 border border-white/10 p-1 rounded-full">
            <button
              type="button"
              onClick={() => setCodeType('qr')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-all ${
                codeType === 'qr'
                  ? 'bg-white text-slate-950 font-bold'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <QrCode className="size-3" aria-hidden="true" />
              <span>QR</span>
            </button>
            <button
              type="button"
              onClick={() => setCodeType('barcode')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-all ${
                codeType === 'barcode'
                  ? 'bg-white text-slate-950 font-bold'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Barcode className="size-3" aria-hidden="true" />
              <span>Barcode</span>
            </button>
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
              onClick={handleDownloadTicket}
              disabled={downloading}
              aria-label="Tải ảnh thẻ Voucher 500.000đ"
              title="Tải ảnh thẻ Voucher về điện thoại / máy tính"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#cfb06c]/40 bg-[#cfb06c]/15 hover:bg-[#cfb06c]/25 px-3 text-xs font-bold text-[#f5d78e] transition-colors shrink-0 disabled:opacity-50"
            >
              {downloading ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="size-3.5" aria-hidden="true" />
              )}
              <span>Tải thẻ</span>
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
