import React, { useState, useEffect, useRef, useId } from 'react';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import {
  Calendar as CalendarIcon,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Phone,
  MapPin,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ExternalLink,
  Gift,
} from 'lucide-react';
import { verifyPartner } from '../lib/supabase';
import { createUnifiedBooking } from '../services/onehubService';
import { useOneHub } from '../context/OneHubContext.jsx';

const BOOKING_SERVICES = [
  {
    name: 'Khám tổng quát & Chụp X-Quang 0đ',
    desc: 'Bác sĩ CKI trực tiếp khám & chụp phim CT Cone Beam 3D miễn phí',
  },
  {
    name: 'Trồng Răng Implant Kỹ Thuật Số',
    desc: 'Trụ chính hãng Thụy Sĩ, Mỹ, Hàn Quốc · Bảo hành trọn đời',
  },
  {
    name: 'Bọc Răng Sứ Thẩm Mỹ Cao Cấp',
    desc: 'Sứ nguyên khối Ceramill, Emax, Lava Plus · Bảo hành 10–15 năm',
  },
  {
    name: 'Niềng Răng Invisalign & Mắc Cài',
    desc: 'Quét dấu hàm iTero 5D xem trước kết quả · Trả góp 0%',
  },
  {
    name: 'Dán Sứ Veneer Siêu Mỏng',
    desc: 'Siêu mỏng 0.2–0.5mm · Bảo tồn tối đa mô răng thật',
  },
  {
    name: 'Tẩy Trắng Răng Laser Whitening',
    desc: 'Bật 3–5 tông trong 45 phút · Tặng kèm cạo vôi răng',
  },
  {
    name: 'Chữa Tủy Răng Công Nghệ Vi Phẫu',
    desc: 'Làm sạch ống tủy không đau · Chụp phim kiểm tra 0đ',
  },
  {
    name: 'Trám Răng Thẩm Mỹ Composite',
    desc: 'Phục hồi răng sâu, sứt mẻ đồng màu men răng thật',
  },
  {
    name: 'Cạo Vôi Răng Siêu Âm Piezotome',
    desc: 'Êm ái không ê buốt · Đánh bóng men răng sáng mịn',
  },
];

const TIME_SLOTS = [
  { value: '08:30', label: '08:30 (Sáng)' },
  { value: '09:30', label: '09:30 (Sáng)' },
  { value: '10:30', label: '10:30 (Sáng)' },
  { value: '11:30', label: '11:30 (Trưa)' },
  { value: '14:00', label: '14:00 (Chiều)' },
  { value: '15:00', label: '15:00 (Chiều)' },
  { value: '16:00', label: '16:00 (Chiều)' },
  { value: '17:30', label: '17:30 (Ngoài giờ)' },
  { value: '18:30', label: '18:30 (Tối)' },
];

function ClaimedVoucher500kBanner() {
  const { activeVoucher } = useOneHub();
  if (!activeVoucher) return null;
  return (
    <div className="rounded-2xl border border-[#cfb06c]/45 bg-gradient-to-r from-[#cfb06c]/20 via-[#FF5722]/15 to-teal-500/15 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-white">
      <div className="size-8 rounded-xl bg-[#cfb06c]/25 border border-[#cfb06c]/40 flex items-center justify-center text-[#f5d78e] shrink-0">
        <Gift className="size-4" aria-hidden="true" />
      </div>
      <span>
        Đang áp dụng <strong>Voucher giảm 500.000 đồng</strong> từ lời mời{' '}
        <span className="font-mono text-[#f5d78e]">#{activeVoucher.inviterRef}</span> cho lịch hẹn này!
      </span>
    </div>
  );
}

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const MONTH_NAMES = [
  'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4',
  'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8',
  'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12',
];

function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatViDate(isoStr) {
  if (!isoStr) return 'Chọn ngày khám';
  const [y, m, d] = isoStr.split('-');
  if (!y || !m || !d) return isoStr;
  return `${d}/${m}/${y}`;
}

function buildCalendarCells(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(year, month, 1 - startOffset + i);
    cells.push({
      iso: toIsoDate(cellDate),
      day: cellDate.getDate(),
      inMonth: cellDate.getMonth() === month,
    });
  }
  return cells;
}

/**
 * Custom Select Dropdown chuẩn UI/UX (thay thế <select> gốc trên cả Desktop & Mobile)
 */
function CustomSelect({ id, labelId, value, options, onChange, icon: RightIcon = ChevronDown }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const selectedOption = options.find((o) => o.value === value) || options[0];

  return (
    <div ref={wrapRef} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-11 md:h-10 w-full items-center justify-between gap-2 rounded-xl border bg-surface px-4 text-left text-base md:text-sm text-foreground outline-none transition-colors focus:border-focus ${open ? 'border-focus' : 'border-border-strong'
          }`}
      >
        <span className="truncate tabular-nums">{selectedOption?.label || value}</span>
        <RightIcon
          className={`size-4 shrink-0 text-muted transition-[transform,rotate] duration-150 ${open && RightIcon === ChevronDown ? 'rotate-180 text-foreground' : ''
            }`}
          aria-hidden="true"
        />
      </button>

      <div
        role="listbox"
        aria-labelledby={labelId}
        aria-hidden={!open}
        className={`absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-2xl border border-border bg-surface-overlay p-1 shadow-popover origin-top transition-[opacity,transform,scale,translate] ${open
          ? 'visible opacity-100 scale-100 translate-y-0 duration-150 ease-out pointer-events-auto'
          : 'invisible opacity-0 scale-95 -translate-y-1 duration-100 ease-in pointer-events-none'
          }`}
      >
        <div className="max-h-[304px] overflow-y-auto pr-0.5 flex flex-col gap-1">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-start justify-between gap-3 rounded-xl px-3 text-left outline-none transition-colors ${isSelected ? 'bg-secondary/60' : 'hover:bg-item-hover'
                  } ${opt.desc ? 'py-2.5' : 'h-10 items-center'}`}
              >
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-sm truncate tabular-nums ${isSelected ? 'font-medium text-foreground' : 'font-normal text-foreground/80'
                      }`}
                  >
                    {opt.label}
                  </span>
                  {opt.desc && (
                    <span className="mt-0.5 block text-xs text-muted line-clamp-1">
                      {opt.desc}
                    </span>
                  )}
                </span>
                <span className="size-4 shrink-0 flex items-center justify-center mt-0.5">
                  {isSelected && <Check className="size-4 text-primary" aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Custom DatePicker Popover chuẩn UI/UX (luôn 6 hàng, đổi nhanh Tháng/Năm, khoá ngày quá khứ)
 */
function CustomDatePicker({ id, labelId, value, minIso, onChange }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('days');
  const wrapRef = useRef(null);

  const todayIso = toIsoDate(new Date());
  const parsed = value ? value.split('-').map(Number) : null;
  const [viewYear, setViewYear] = useState(parsed?.[0] || new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState((parsed?.[1] || new Date().getMonth() + 1) - 1);

  useEffect(() => {
    if (value) {
      const [y, m] = value.split('-').map(Number);
      if (y && m) {
        setViewYear(y);
        setViewMonth(m - 1);
      }
    }
  }, [value]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setMode('days');
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setMode('days');
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const cells = buildCalendarCells(viewYear, viewMonth);
  const yearStart = Math.floor(viewYear / 12) * 12;

  const stepPrev = () => {
    if (mode === 'days') {
      if (viewMonth === 0) {
        setViewMonth(11);
        setViewYear((y) => y - 1);
      } else {
        setViewMonth((m) => m - 1);
      }
    } else if (mode === 'months') {
      setViewYear((y) => y - 1);
    } else {
      setViewYear((y) => y - 12);
    }
  };

  const stepNext = () => {
    if (mode === 'days') {
      if (viewMonth === 11) {
        setViewMonth(0);
        setViewYear((y) => y + 1);
      } else {
        setViewMonth((m) => m + 1);
      }
    } else if (mode === 'months') {
      setViewYear((y) => y + 1);
    } else {
      setViewYear((y) => y + 12);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        id={id}
        type="button"
        aria-labelledby={labelId}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOpen((prev) => !prev);
          setMode('days');
        }}
        className={`flex h-11 md:h-10 w-full items-center justify-between gap-2 rounded-xl border bg-surface px-4 text-left text-base md:text-sm text-foreground outline-none transition-colors focus:border-focus tabular-nums ${open ? 'border-focus' : 'border-border-strong'
          }`}
      >
        <span>{formatViDate(value)}</span>
        <CalendarIcon className="size-4 shrink-0 text-muted" aria-hidden="true" />
      </button>

      <div
        role="dialog"
        aria-label="Chọn ngày khám"
        aria-hidden={!open}
        className={`absolute left-0 top-[calc(100%+8px)] z-50 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface-overlay p-3.5 shadow-popover origin-top-left transition-[opacity,transform,scale,translate] ${open
          ? 'visible opacity-100 scale-100 translate-y-0 duration-150 ease-out pointer-events-auto'
          : 'invisible opacity-0 scale-95 -translate-y-1 duration-100 ease-in pointer-events-none'
          }`}
      >
        {/* Header lịch */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => setMode((m) => (m === 'days' ? 'months' : m === 'months' ? 'years' : 'days'))}
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-foreground outline-none hover:bg-item-hover tabular-nums whitespace-nowrap"
          >
            <span>
              {mode === 'days'
                ? `${MONTH_NAMES[viewMonth]}, ${viewYear}`
                : mode === 'months'
                  ? `${viewYear}`
                  : `${yearStart} – ${yearStart + 11}`}
            </span>
            <ChevronDown className="size-3.5 text-muted" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              aria-label="Trước"
              onClick={stepPrev}
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted outline-none hover:bg-item-hover hover:text-foreground"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              aria-label="Sau"
              onClick={stepNext}
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted outline-none hover:bg-item-hover hover:text-foreground"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Khung lưới giữ cố định chiều cao từ lưới 6 hàng ngày */}
        <div className="relative">
          <div className={mode !== 'days' ? 'invisible pointer-events-none' : ''} aria-hidden={mode !== 'days'}>
            <div className="grid grid-cols-7 mb-1 text-center text-xs font-medium text-muted">
              {WEEKDAYS.map((wd) => (
                <span key={wd} className="py-1">
                  {wd}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-y-1">
              {cells.map((cell) => {
                const isDisabled = minIso && cell.iso < minIso;
                const isSelected = cell.iso === value;
                const isToday = cell.iso === todayIso;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={isDisabled}
                    tabIndex={open && mode === 'days' && !isDisabled ? 0 : -1}
                    onClick={() => {
                      onChange(cell.iso);
                      setOpen(false);
                    }}
                    className={`relative flex h-9 w-full flex-col items-center justify-center rounded-xl text-xs tabular-nums outline-none transition-colors ${isDisabled
                      ? 'text-muted opacity-40 cursor-not-allowed'
                      : isSelected
                        ? 'bg-primary text-primary-foreground font-semibold'
                        : cell.inMonth
                          ? `text-foreground hover:bg-item-hover ${isToday ? 'font-semibold' : ''}`
                          : 'text-muted hover:bg-item-hover'
                      }`}
                  >
                    <span>{cell.day}</span>
                    {isToday && (
                      <span
                        aria-hidden="true"
                        className={`size-1 rounded-full mt-0.5 ${isSelected ? 'bg-primary-foreground' : 'bg-foreground'
                          }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tầng chọn 12 tháng */}
          {mode === 'months' && (
            <div className="absolute inset-0 grid grid-cols-3 gap-2 content-center bg-surface-overlay">
              {MONTH_NAMES.map((mName, idx) => {
                const isCurrentMonth = idx === viewMonth;
                return (
                  <button
                    key={mName}
                    type="button"
                    onClick={() => {
                      setViewMonth(idx);
                      setMode('days');
                    }}
                    className={`h-10 rounded-xl text-xs font-medium outline-none transition-colors ${isCurrentMonth
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-item-hover'
                      }`}
                  >
                    Th{idx + 1}
                  </button>
                );
              })}
            </div>
          )}

          {/* Tầng chọn 12 năm */}
          {mode === 'years' && (
            <div className="absolute inset-0 grid grid-cols-3 gap-2 content-center bg-surface-overlay">
              {Array.from({ length: 12 }, (_, i) => yearStart + i).map((yr) => {
                const isCurrentYear = yr === viewYear;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      setViewYear(yr);
                      setMode('months');
                    }}
                    className={`h-10 rounded-xl text-xs font-medium tabular-nums outline-none transition-colors ${isCurrentYear
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-item-hover'
                      }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BookingPage({
  initialRefCode,
  initialService,
  onBackToWebsite,
  onGoToReception,
}) {
  const nameId = useId();
  const phoneId = useId();
  const serviceId = useId();
  const serviceLabelId = useId();
  const dateId = useId();
  const dateLabelId = useId();
  const timeId = useId();
  const timeLabelId = useId();
  const noteId = useId();

  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);

  const [refCode, setRefCode] = useState('');
  const [partner, setPartner] = useState(null);

  const todayDate = new Date();
  const minDateIso = toIsoDate(todayDate);

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowIso = toIsoDate(tomorrowDate);

  const dayAfterDate = new Date();
  dayAfterDate.setDate(dayAfterDate.getDate() + 2);
  const dayAfterIso = toIsoDate(dayAfterDate);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    treatment: initialService || BOOKING_SERVICES[0].name,
    appointmentDate: tomorrowIso,
    appointmentTime: '09:30',
    note: '',
  });

  const [fieldErrors, setFieldErrors] = useState({ name: '', phone: '' });
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  useEffect(() => {
    if (initialService) {
      setFormData((prev) => ({ ...prev, treatment: initialService }));
    }
  }, [initialService]);

  useEffect(() => {
    let codeFromUrl = initialRefCode || '';
    let serviceFromUrl = initialService || '';

    const searchParams = new URLSearchParams(window.location.search);
    if (!codeFromUrl) codeFromUrl = searchParams.get('ref') || '';
    if (!serviceFromUrl) serviceFromUrl = searchParams.get('service') || '';

    const hash = window.location.hash;
    if (hash.includes('?')) {
      const hashParams = new URLSearchParams(hash.split('?')[1]);
      if (!codeFromUrl) codeFromUrl = hashParams.get('ref') || '';
      if (!serviceFromUrl) serviceFromUrl = hashParams.get('service') || '';
    }

    if (serviceFromUrl) {
      setFormData((prev) => ({ ...prev, treatment: serviceFromUrl }));
    }

    if (codeFromUrl) {
      setRefCode(codeFromUrl);
      verifyPartner(codeFromUrl).then((res) => {
        if (res.success && res.partner) {
          setPartner(res.partner);
        } else {
          setPartner(null);
        }
      });
    }
  }, [initialRefCode, initialService]);

  const serviceOptions = BOOKING_SERVICES.some((s) => s.name === formData.treatment)
    ? BOOKING_SERVICES.map((s) => ({ value: s.name, label: s.name, desc: s.desc }))
    : [
      { value: formData.treatment, label: formData.treatment, desc: 'Dịch vụ đã chọn từ trang chủ' },
      ...BOOKING_SERVICES.map((s) => ({ value: s.name, label: s.name, desc: s.desc })),
    ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setServerError('');
    const nextErrors = { name: '', phone: '' };
    const cleanName = formData.name.trim();
    const cleanDigits = formData.phone.replace(/\D/g, '');

    if (!cleanName) {
      nextErrors.name = 'Chưa nhập họ và tên người khám';
    }
    if (!formData.phone.trim()) {
      nextErrors.phone = 'Chưa nhập số điện thoại liên hệ';
    } else if (cleanDigits.length < 9 || cleanDigits.length > 11) {
      nextErrors.phone = 'Số điện thoại cần từ 9 đến 11 chữ số';
    }

    setFieldErrors(nextErrors);
    if (nextErrors.name) {
      nameInputRef.current?.focus();
      return;
    }
    if (nextErrors.phone) {
      phoneInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    const res = await createUnifiedBooking({
      businessId: 'biz-hh-dental',
      serviceName: formData.treatment,
      customerName: cleanName,
      customerPhone: formData.phone.trim(),
      appointmentDate: formData.appointmentDate,
      appointmentTime: formData.appointmentTime,
      notes: formData.note.trim(),
      referralCode: partner?.code || refCode,
    });
    setSubmitting(false);

    if (!res.success) {
      setServerError(res.error);
    } else {
      setBookingSuccess(res);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.55 },
      });
    }
  };

  return (
    <div className="min-h-screen bg-ambient-mesh text-foreground flex flex-col">
      {/* Thanh phụ ngữ cảnh trang đặt lịch (không sticky để tránh trùng thanh điều hướng Toàn Mỹ Group) */}
      <div className="relative z-20 bg-white/[0.03] border-b border-white/10">
        <div className="max-w-[880px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToWebsite}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground whitespace-nowrap outline-none hover:bg-button-hover transition-colors shrink-0"
            >
              <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Nha Khoa HH Dental</span>
            </button>

            <span className="hidden sm:inline text-xs font-semibold text-muted truncate">
              Đặt lịch khám trực tuyến
            </span>
          </div>

          <a
            href="tel:0938033032"
            className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground whitespace-nowrap outline-none hover:bg-button-hover transition-colors tabular-nums shrink-0"
          >
            <Phone className="size-3.5 text-primary shrink-0" aria-hidden="true" />
            <span>0938 033 032</span>
          </a>
        </div>
      </div>

      <main className="flex-1 py-6 sm:py-10 px-4 sm:px-6">
        <div className="max-w-[880px] mx-auto space-y-5">
          <ClaimedVoucher500kBanner />
          {bookingSuccess ? (
            /* ===================== TRẠNG THÁI: ĐẶT LỊCH THÀNH CÔNG ===================== */
            <div className="max-w-2xl mx-auto rounded-2xl border border-border bg-surface p-5 sm:p-8">
              <div className="flex items-start gap-3.5">
                <div className="size-10 rounded-full bg-emerald-500/10 text-emerald-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl font-bold text-foreground text-balance">
                    Đã ghi nhận lịch hẹn của {formData.name}
                  </h1>
                  <p className="mt-1 text-sm text-muted leading-relaxed text-pretty">
                    Bộ phận Lễ tân HH Dental sẽ gọi xác nhận qua số{' '}
                    <strong className="font-semibold text-foreground tabular-nums">{formData.phone}</strong>{' '}
                    trong vòng 15 phút làm việc.
                  </p>
                </div>
              </div>

              {/* Phiếu hẹn điện tử kèm QR Check-in */}
              <div className="mt-6 rounded-2xl border border-border bg-background p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-5 border-b border-border">
                  <div>
                    <span className="text-xs font-medium uppercase tracking-wider text-muted block">
                      Mã phiếu hẹn tiếp nhận
                    </span>
                    <span className="mt-1 block text-2xl font-bold font-mono text-primary tabular-nums">
                      {bookingSuccess.bookingCode}
                    </span>
                    <span className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                      <Check className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Miễn phí Khám tổng quát &amp; Chụp phim CT 3D (0đ)</span>
                    </span>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-white/20 shrink-0 self-start sm:self-center">
                    <QRCodeSVG
                      value={`HH-CHECKIN:${bookingSuccess.bookingCode}:${formData.phone}`}
                      size={88}
                      level="M"
                    />
                    <span className="mt-1.5 block text-xs font-mono text-center text-slate-700 font-semibold">
                      QR CHECK-IN
                    </span>
                  </div>
                </div>

                {/* Khối nhãn - giá trị chi tiết lịch hẹn */}
                <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-xs text-muted">Dịch vụ đăng ký</dt>
                    <dd className="mt-0.5 font-medium text-foreground">{formData.treatment}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Thời gian dự kiến</dt>
                    <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                      {formData.appointmentTime} · Ngày {formatViDate(formData.appointmentDate)}
                    </dd>
                  </div>
                  {(partner || refCode) && (
                    <div>
                      <dt className="text-xs text-muted">Mã ưu đãi giới thiệu</dt>
                      <dd className="mt-0.5 font-mono font-semibold text-primary">
                        #{partner ? partner.code : refCode.toUpperCase()}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-xs text-muted">Địa điểm thăm khám</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      Chung cư Kingdom, Quận 10, TP.HCM
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setBookingSuccess(null);
                    setFormData((prev) => ({
                      ...prev,
                      name: '',
                      phone: '',
                      note: '',
                    }));
                  }}
                  className="inline-flex min-h-11 md:min-h-10 items-center justify-center rounded-xl border border-border-strong bg-surface px-5 py-2 text-sm font-medium text-foreground whitespace-nowrap outline-none hover:bg-button-hover transition-colors"
                >
                  Đặt thêm lịch hẹn khác
                </button>

                <button
                  type="button"
                  onClick={onBackToWebsite}
                  className="inline-flex min-h-11 md:min-h-10 items-center justify-center rounded-xl bg-primary px-6 py-2 text-sm font-medium text-primary-foreground whitespace-nowrap outline-none hover:bg-primary-hover transition-colors"
                >
                  Về trang chủ phòng khám
                </button>
              </div>

              {/* Liên kết kiểm tra nhanh cho nhân sự nội bộ */}
              <div className="mt-6 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>Lịch hẹn đã đồng bộ sang danh sách chờ khám CRM.</span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={onGoToReception}
                    className="min-h-8 inline-flex items-center text-foreground/75 hover:text-foreground hover:underline outline-none whitespace-nowrap"
                  >
                    Quầy Lễ Tân nội bộ
                  </button>
                  <a
                    href="https://hh-dental-crm.drminhdat-work.workers.dev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-8 inline-flex items-center gap-1 text-primary hover:underline outline-none font-medium whitespace-nowrap"
                  >
                    <span>Mở HH Dental CRM</span>
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          ) : (
            /* ===================== FORM ĐẶT LỊCH KHÁM (2 CỘT DESKTOP, 1 CỘT MOBILE) ===================== */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Cột trái: Form 1 cột thẳng mép chuẩn UI/UX (7 cột) */}
              <section className="lg:col-span-7 rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <div>
                  <h1 className="text-xl font-bold text-foreground text-balance">
                    Đặt lịch thăm khám &amp; tư vấn
                  </h1>
                  <p className="mt-1 text-sm text-muted leading-relaxed text-pretty">
                    Điền thông tin bên dưới để giữ lịch hẹn trước, không phải chờ đợi khi đến phòng khám.
                  </p>
                </div>

                {/* Banner chỉ dành cho lỗi kết nối máy chủ */}
                {serverError && (
                  <div
                    role="alert"
                    className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3.5 flex items-start gap-2.5 text-sm text-red-700"
                  >
                    <AlertCircle className="size-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{serverError}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-3.5">
                  {/* 1. Họ và tên */}
                  <div className="space-y-1.5">
                    <label htmlFor={nameId} className="block w-fit cursor-pointer text-sm font-medium text-foreground">
                      Họ và tên
                    </label>
                    <input
                      ref={nameInputRef}
                      id={nameId}
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      placeholder="Ví dụ: Nguyễn Văn An"
                      aria-invalid={Boolean(fieldErrors.name)}
                      className={`w-full h-11 md:h-10 rounded-xl border bg-surface px-4 text-base md:text-sm text-foreground placeholder:text-muted outline-none transition-colors ${fieldErrors.name ? 'border-red-500' : 'border-border-strong focus:border-focus'
                        }`}
                    />
                    <p className="min-h-4 text-xs text-red-600">{fieldErrors.name}</p>
                  </div>

                  {/* 2. Số điện thoại liên hệ */}
                  <div className="space-y-1.5">
                    <label htmlFor={phoneId} className="block w-fit cursor-pointer text-sm font-medium text-foreground">
                      Số điện thoại liên hệ
                    </label>
                    <input
                      ref={phoneInputRef}
                      id={phoneId}
                      type="tel"
                      inputMode="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: '' }));
                      }}
                      placeholder="Ví dụ: 0912 345 678"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      className={`w-full h-11 md:h-10 rounded-xl border bg-surface px-4 text-base md:text-sm text-foreground placeholder:text-muted outline-none transition-colors tabular-nums ${fieldErrors.phone ? 'border-red-500' : 'border-border-strong focus:border-focus'
                        }`}
                    />
                    <p className="min-h-4 text-xs text-red-600">{fieldErrors.phone}</p>
                  </div>

                  {/* 3. Chọn Dịch vụ quan tâm (Custom Select) */}
                  <div className="space-y-1.5">
                    <label
                      id={serviceLabelId}
                      htmlFor={serviceId}
                      className="block w-fit cursor-pointer text-sm font-medium text-foreground"
                    >
                      Dịch vụ quan tâm
                    </label>
                    <CustomSelect
                      id={serviceId}
                      labelId={serviceLabelId}
                      value={formData.treatment}
                      options={serviceOptions}
                      onChange={(val) => setFormData({ ...formData, treatment: val })}
                    />
                  </div>

                  {/* 4. Chọn Ngày khám dự kiến */}
                  <div className="pt-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        id={dateLabelId}
                        htmlFor={dateId}
                        className="w-fit cursor-pointer text-sm font-medium text-foreground whitespace-nowrap"
                      >
                        Ngày khám dự kiến
                      </label>
                      <div className="flex items-center gap-1.5 text-xs shrink-0">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, appointmentDate: tomorrowIso })}
                          className={`inline-flex h-8 items-center rounded-full px-3 font-medium whitespace-nowrap outline-none transition-colors ${formData.appointmentDate === tomorrowIso
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary/70 text-foreground/80 hover:bg-secondary hover:text-foreground'
                            }`}
                        >
                          Ngày mai
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, appointmentDate: dayAfterIso })}
                          className={`inline-flex h-8 items-center rounded-full px-3 font-medium whitespace-nowrap outline-none transition-colors ${formData.appointmentDate === dayAfterIso
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary/70 text-foreground/80 hover:bg-secondary hover:text-foreground'
                            }`}
                        >
                          Ngày kia
                        </button>
                      </div>
                    </div>

                    <CustomDatePicker
                      id={dateId}
                      labelId={dateLabelId}
                      value={formData.appointmentDate}
                      minIso={minDateIso}
                      onChange={(iso) => setFormData({ ...formData, appointmentDate: iso })}
                    />
                  </div>

                  {/* 5. Chọn Khung giờ hẹn */}
                  <div className="pt-1 space-y-1.5">
                    <label
                      id={timeLabelId}
                      htmlFor={timeId}
                      className="block w-fit cursor-pointer text-sm font-medium text-foreground"
                    >
                      Khung giờ hẹn
                    </label>
                    <CustomSelect
                      id={timeId}
                      labelId={timeLabelId}
                      value={formData.appointmentTime}
                      options={TIME_SLOTS}
                      icon={Clock}
                      onChange={(val) => setFormData({ ...formData, appointmentTime: val })}
                    />
                  </div>

                  {/* 6. Ghi chú triệu chứng (Trường tuỳ chọn duy nhất -> đánh dấu "Không bắt buộc") */}
                  <div className="pt-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor={noteId} className="w-fit cursor-pointer text-sm font-medium text-foreground">
                        Ghi chú triệu chứng
                      </label>
                      <span className="text-xs text-muted whitespace-nowrap">Không bắt buộc</span>
                    </div>
                    <textarea
                      id={noteId}
                      rows={3}
                      value={formData.note}
                      onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                      placeholder="Ví dụ: Ê buốt răng hàm dưới bên phải, muốn tư vấn bọc sứ..."
                      className="w-full rounded-xl border border-border-strong bg-surface px-4 py-2.5 text-base md:text-sm text-foreground placeholder:text-muted outline-none transition-colors focus:border-focus"
                    />
                  </div>

                  <input type="hidden" name="ref" value={refCode} />

                  {/* Nút gửi duy nhất trong form: cùng mép trái phải với các ô nhập */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      aria-disabled={submitting || undefined}
                      aria-busy={submitting || undefined}
                      onClick={(e) => {
                        if (submitting || e.detail > 1) e.preventDefault();
                      }}
                      className={`relative inline-flex min-h-11 md:min-h-10 w-full items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground whitespace-nowrap outline-none hover:bg-primary-hover transition-colors ${submitting ? 'cursor-progress' : ''
                        }`}
                    >
                      <span className={submitting ? 'invisible' : ''}>
                        Xác nhận đặt lịch khám
                      </span>
                      {submitting && (
                        <Loader2
                          className="absolute inset-0 m-auto size-4 animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                      )}
                    </button>

                    <p className="mt-2.5 text-xs text-muted text-center text-pretty">
                      Bảo mật thông tin y tế · Miễn phí khám ban đầu &amp; tư vấn phác đồ.
                    </p>
                  </div>
                </form>
              </section>

              {/* Cột phải: Tóm tắt quyền lợi ưu đãi & Địa chỉ phòng khám (5 cột) */}
              <aside className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
                {/* Hiển thị mã ưu đãi nếu đi từ QR Voucher CTV (CHỈ HIỆN MÃ ID, KHÔNG HIỆN TÊN CTV) */}
                {(partner || refCode) && (
                  <div className="rounded-2xl border border-border bg-primary-light p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <div className="size-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                        <ShieldCheck className="size-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                          Đã kích hoạt thẻ ưu đãi
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-foreground">
                          Mã giới thiệu:{' '}
                          <span className="font-mono text-primary">
                            #{partner ? partner.code : refCode.toUpperCase()}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-foreground/80 leading-relaxed line-clamp-2 text-pretty">
                          Miễn phí khám tổng quát, chụp CT 3D và hưởng ưu đãi tại quầy lễ tân.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tóm tắt lịch hẹn đang chọn */}
                <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-3.5">
                  <h2 className="text-base font-semibold text-foreground">
                    Tóm tắt lịch hẹn
                  </h2>

                  <dl className="space-y-2.5 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-muted shrink-0">Dịch vụ</dt>
                      <dd className="font-medium text-foreground text-right truncate">{formData.treatment}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted shrink-0">Thời gian</dt>
                      <dd className="font-medium text-foreground text-right tabular-nums whitespace-nowrap">
                        {formData.appointmentTime} · {formatViDate(formData.appointmentDate)}
                      </dd>
                    </div>
                    <div className="pt-2.5 border-t border-border flex items-center justify-between gap-3">
                      <dt className="text-muted shrink-0">Phí khám &amp; CT 3D</dt>
                      <dd className="font-bold text-primary tabular-nums whitespace-nowrap">0đ (Miễn phí)</dd>
                    </div>
                  </dl>
                </div>

                {/* Thông tin phòng khám */}
                <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-2.5 text-xs sm:text-sm">
                  <h2 className="text-base font-semibold text-foreground">
                    Địa chỉ thăm khám
                  </h2>
                  <div className="flex items-start gap-2.5 text-foreground/85">
                    <MapPin className="size-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Chung cư Kingdom, Quận 10, TP.HCM</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-foreground/85 tabular-nums">
                    <Clock className="size-4 text-primary shrink-0" aria-hidden="true" />
                    <span>T2 – T7: 08:30 – 19:30 · CN: 08:30 – 17:00</span>
                  </div>
                  <p className="pt-2 border-t border-border text-xs text-muted truncate">
                    GPHĐ Sở Y Tế: <span className="font-mono">09252/HCM-GPHĐ</span>
                  </p>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
