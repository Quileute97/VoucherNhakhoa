import React, { useState, useEffect, useRef, useId, useMemo } from 'react';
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
  Building2,
  Sparkles,
} from 'lucide-react';
import { verifyPartner } from '../lib/supabase';
import { createUnifiedBooking } from '../services/onehubService';
import { useOneHub } from '../context/OneHubContext.jsx';
import { formatVnd } from './OneHub/shared/BusinessCard.jsx';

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
  { value: '19:30', label: '19:30 (Tối)' },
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
  if (!isoStr) return 'Chọn ngày hẹn';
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
 * Custom Select Dropdown chuẩn UI/UX đa nền tảng (thay thế <select> gốc trên cả Desktop & Mobile)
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
        <span className="truncate tabular-nums flex items-center gap-2 min-w-0">
          <span className="truncate">{selectedOption?.label || value}</span>
          {selectedOption?.badge && (
            <span className="hidden sm:inline-flex rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-teal-300 shrink-0">
              {selectedOption.badge}
            </span>
          )}
        </span>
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
                key={opt.value === '' ? '__empty__' : opt.value}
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
                  <span className="flex items-center justify-between gap-2">
                    <span
                      className={`block text-sm truncate tabular-nums ${isSelected ? 'font-medium text-foreground' : 'font-normal text-foreground/85'
                        }`}
                    >
                      {opt.label}
                    </span>
                    {opt.priceLabel && (
                      <span className="text-xs font-semibold text-teal-300 tabular-nums shrink-0">
                        {opt.priceLabel}
                      </span>
                    )}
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
        aria-label="Chọn ngày hẹn"
        aria-hidden={!open}
        className={`absolute left-0 top-[calc(100%+8px)] z-50 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface-overlay p-3.5 shadow-popover origin-top-left transition-[opacity,transform,scale,translate] ${open
          ? 'visible opacity-100 scale-100 translate-y-0 duration-150 ease-out pointer-events-auto'
          : 'invisible opacity-0 scale-95 -translate-y-1 duration-100 ease-in pointer-events-none'
          }`}
      >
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
  initialBusinessSlug,
  onBackToWebsite,
  onGoToReception,
}) {
  const { businesses, user, refreshEcosystem } = useOneHub();

  const nameId = useId();
  const phoneId = useId();
  const businessFieldId = useId();
  const businessLabelId = useId();
  const serviceId = useId();
  const serviceLabelId = useId();
  const dateId = useId();
  const dateLabelId = useId();
  const timeId = useId();
  const timeLabelId = useId();
  const refInputId = useId();
  const noteId = useId();

  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);

  const [refCode, setRefCode] = useState(initialRefCode || '');
  const [partner, setPartner] = useState(null);

  const todayDate = new Date();
  const minDateIso = toIsoDate(todayDate);

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowIso = toIsoDate(tomorrowDate);

  const dayAfterDate = new Date();
  dayAfterDate.setDate(dayAfterDate.getDate() + 2);
  const dayAfterIso = toIsoDate(dayAfterDate);

  // Resolve initial business partner from prop or URL (?business= / ?slug=)
  const resolveInitialBusinessId = () => {
    let bizKey = initialBusinessSlug || '';
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      if (!bizKey) bizKey = searchParams.get('business') || searchParams.get('slug') || '';
    }
    if (bizKey) {
      const found = businesses.find((b) => b.slug === bizKey || b.id === bizKey);
      if (found) return found.id;
    }
    return businesses[0]?.id || 'biz-hh-dental';
  };

  const [formData, setFormData] = useState(() => ({
    name: user?.fullName || '',
    phone: user?.phone || '',
    businessId: resolveInitialBusinessId(),
    treatment: initialService || '',
    appointmentDate: tomorrowIso,
    appointmentTime: '09:30',
    note: '',
  }));

  const [fieldErrors, setFieldErrors] = useState({ name: '', phone: '' });
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.fullName || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    let codeFromUrl = initialRefCode || '';
    let serviceFromUrl = initialService || '';
    let bizFromUrl = initialBusinessSlug || '';

    const searchParams = new URLSearchParams(window.location.search);
    if (!codeFromUrl) codeFromUrl = searchParams.get('ref') || '';
    if (!serviceFromUrl) serviceFromUrl = searchParams.get('service') || '';
    if (!bizFromUrl) bizFromUrl = searchParams.get('business') || searchParams.get('slug') || '';

    const hash = window.location.hash;
    if (hash.includes('?')) {
      const hashParams = new URLSearchParams(hash.split('?')[1]);
      if (!codeFromUrl) codeFromUrl = hashParams.get('ref') || '';
      if (!serviceFromUrl) serviceFromUrl = hashParams.get('service') || '';
      if (!bizFromUrl) bizFromUrl = hashParams.get('business') || hashParams.get('slug') || '';
    }

    if (bizFromUrl) {
      const matchedBiz = businesses.find((b) => b.slug === bizFromUrl || b.id === bizFromUrl);
      if (matchedBiz) {
        setFormData((prev) => ({
          ...prev,
          businessId: matchedBiz.id,
          treatment: serviceFromUrl || '',
        }));
      }
    } else if (serviceFromUrl) {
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
  }, [initialRefCode, initialService, initialBusinessSlug, businesses]);

  const selectedBusiness = useMemo(
    () => businesses.find((b) => b.id === formData.businessId) || businesses[0] || null,
    [businesses, formData.businessId]
  );

  // 1. Options for Đối tác kinh doanh (Multi-Business Partner selector)
  const businessOptions = useMemo(
    () =>
      businesses.map((biz) => ({
        value: biz.id,
        label: biz.name,
        badge: biz.categories?.[0]?.name || '',
        desc: `${biz.tagline || biz.categories?.[0]?.nameVi || ''} · ${biz.address || ''}`,
      })),
    [businesses]
  );

  // 2. Options for Gói dịch vụ của Đối tác đang chọn (Có thể bỏ trống)
  const partnerServices = selectedBusiness?.services || [];
  const serviceOptions = useMemo(() => {
    const emptyOption = {
      value: '',
      label: 'Để trống — Tư vấn chọn gói khi đến cơ sở',
      desc: 'Không bắt buộc chọn trước · Nhân viên sẽ tư vấn trực tiếp theo nhu cầu thực tế',
      priceLabel: 'Tuỳ chọn',
    };

    const mapped = partnerServices.map((s) => ({
      value: s.name,
      label: s.name,
      desc: s.description || `${s.durationMinutes || 45} phút`,
      priceLabel: formatVnd(s.defaultPrice),
    }));

    if (
      formData.treatment &&
      !partnerServices.some((s) => s.name === formData.treatment)
    ) {
      return [
        emptyOption,
        {
          value: formData.treatment,
          label: formData.treatment,
          desc: `Dịch vụ đã chọn tại ${selectedBusiness?.name || 'đối tác'}`,
        },
        ...mapped,
      ];
    }

    return [emptyOption, ...mapped];
  }, [partnerServices, formData.treatment, selectedBusiness?.name]);

  const selectedServiceObj = useMemo(
    () => partnerServices.find((s) => s.name === formData.treatment) || null,
    [partnerServices, formData.treatment]
  );

  const handleBusinessChange = (nextBizId) => {
    setFormData((prev) => ({
      ...prev,
      businessId: nextBizId,
      // Reset Gói dịch vụ về rỗng (có thể bỏ trống) khi đổi Đối tác kinh doanh
      treatment: '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setServerError('');
    const nextErrors = { name: '', phone: '' };
    const cleanName = formData.name.trim();
    const cleanDigits = formData.phone.replace(/\D/g, '');

    if (!cleanName) {
      nextErrors.name = 'Chưa nhập họ và tên người đặt lịch';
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
      businessId: selectedBusiness?.id || 'biz-hh-dental',
      serviceId: selectedServiceObj?.id || null,
      serviceName: formData.treatment.trim(), // Cho phép bỏ trống!
      customerUser: user,
      customerName: cleanName,
      customerPhone: formData.phone.trim(),
      customerEmail: user?.email || '',
      appointmentDate: formData.appointmentDate,
      appointmentTime: formData.appointmentTime,
      notes: formData.note.trim(),
      referralCode: partner?.code || refCode.trim(),
    });
    setSubmitting(false);

    if (!res.success) {
      setServerError(res.error);
    } else {
      setBookingSuccess(res);
      refreshEcosystem();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.55 },
      });
    }
  };

  const activePhone = selectedBusiness?.phone || '0938 033 032';
  const activePhoneHref = `tel:${activePhone.replace(/\s+/g, '')}`;
  const activeAddress = selectedBusiness?.address || 'Chung cư Kingdom, Quận 10, TP.HCM';
  const activeHours =
    selectedBusiness?.locations?.[0]?.openingHours ||
    'T2 – CN: 08:30 – 20:00';
  const notePlaceholder =
    selectedBusiness?.slug === 'new-hair-salon'
      ? 'Ví dụ: Muốn tư vấn uốn sóng lơi Hàn Quốc và nhuộm nâu Bambi tôn da...'
      : selectedBusiness?.slug === 'hh-dental'
        ? 'Ví dụ: Ê buốt răng hàm dưới bên phải, muốn tư vấn bọc sứ...'
        : `Ví dụ: Yêu cầu tư vấn thêm hoặc ghi chú khung giờ tại ${selectedBusiness?.name || 'cơ sở'}...`;

  return (
    <div className="min-h-screen bg-ambient-mesh text-foreground flex flex-col">
      {/* Thanh phụ ngữ cảnh trang đặt lịch đa đối tác OneTouch */}
      <div className="relative z-20 bg-white/[0.03] border-b border-white/10">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToWebsite}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground whitespace-nowrap outline-none hover:bg-button-hover transition-colors shrink-0"
            >
              <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Quay lại OneTouch</span>
            </button>

            <span className="hidden sm:inline text-xs font-semibold text-muted truncate">
              Đặt lịch đa Thương hiệu · {selectedBusiness?.name || 'Toàn Mỹ Group'}
            </span>
          </div>

          <a
            href={activePhoneHref}
            className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground whitespace-nowrap outline-none hover:bg-button-hover transition-colors tabular-nums shrink-0"
          >
            <Phone className="size-3.5 text-primary shrink-0" aria-hidden="true" />
            <span>{activePhone}</span>
          </a>
        </div>
      </div>

      <main className="flex-1 py-6 sm:py-10 px-4 sm:px-6">
        <div className="max-w-[960px] mx-auto space-y-5">
          <ClaimedVoucher500kBanner />

          {bookingSuccess ? (
            /* ===================== TRẠNG THÁI: ĐẶT LỊCH THÀNH CÔNG ===================== */
            <div className="max-w-2xl mx-auto glass-panel-glow rounded-3xl p-5 sm:p-8">
              <div className="flex items-start gap-3.5">
                <div className="size-10 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl font-bold text-foreground text-balance">
                    Đã ghi nhận lịch hẹn của {formData.name}
                  </h1>
                  <p className="mt-1 text-sm text-muted leading-relaxed text-pretty">
                    Bộ phận tiếp nhận tại <strong className="text-foreground">{selectedBusiness?.name}</strong> sẽ gọi xác nhận qua số{' '}
                    <strong className="font-semibold text-foreground tabular-nums">{formData.phone}</strong>{' '}
                    trong ít phút.
                  </p>
                </div>
              </div>

              {/* Phiếu hẹn điện tử kèm QR Check-in */}
              <div className="mt-6 rounded-2xl border border-white/10 bg-black/40 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-5 border-b border-white/10">
                  <div>
                    <span className="text-xs font-medium uppercase tracking-wider text-muted block">
                      Mã phiếu hẹn OneTouch
                    </span>
                    <span className="mt-1 block text-2xl font-bold font-mono text-primary tabular-nums">
                      {bookingSuccess.bookingCode}
                    </span>
                    <span className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-teal-300">
                      <Check className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Ưu tiên tiếp đón đúng khung giờ tại {selectedBusiness?.name}</span>
                    </span>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-white/20 shrink-0 self-start sm:self-center">
                    <QRCodeSVG
                      value={`ONETOUCH-CHECKIN:${bookingSuccess.bookingCode}:${selectedBusiness?.slug || 'partner'}:${formData.phone}`}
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
                    <dt className="text-xs text-muted">Đối tác kinh doanh</dt>
                    <dd className="mt-0.5 font-semibold text-foreground">{selectedBusiness?.name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Gói dịch vụ đăng ký</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {formData.treatment.trim() || 'Chưa chọn gói (Tư vấn trực tiếp tại cơ sở)'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Thời gian dự kiến</dt>
                    <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                      {formData.appointmentTime} · Ngày {formatViDate(formData.appointmentDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Địa điểm phục vụ</dt>
                    <dd className="mt-0.5 font-medium text-foreground">{activeAddress}</dd>
                  </div>
                  {(partner || refCode.trim()) && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-muted">Mã ưu đãi giới thiệu</dt>
                      <dd className="mt-0.5 font-mono font-semibold text-primary">
                        #{partner ? partner.code : refCode.trim().toUpperCase()}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setBookingSuccess(null);
                    setFormData((prev) => ({
                      ...prev,
                      name: user?.fullName || '',
                      phone: user?.phone || '',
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
                  Về trang chủ OneTouch
                </button>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>Lịch hẹn đã đồng bộ trực tiếp sang hệ thống Toàn Mỹ CRM.</span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={onGoToReception}
                    className="min-h-8 inline-flex items-center text-foreground/75 hover:text-foreground hover:underline outline-none whitespace-nowrap"
                  >
                    Quầy Lễ Tân nội bộ
                  </button>
                  <a
                    href="https://crm-toanmygroup.cloud/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-8 inline-flex items-center gap-1 text-primary hover:underline outline-none font-medium whitespace-nowrap"
                  >
                    <span>Mở CRM Toàn Mỹ Group</span>
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          ) : (
            /* ===================== FORM ĐẶT LỊCH ĐA DOANH NGHIỆP (2 CỘT DESKTOP, 1 CỘT MOBILE) ===================== */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Cột trái: Form đặt lịch Custom đa nền tảng (7 cột) */}
              <section className="lg:col-span-7 glass-panel-glow rounded-3xl p-5 sm:p-7">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                    <Sparkles className="size-3" aria-hidden="true" />
                    <span>OneTouch Multi-Partner Booking</span>
                  </span>
                  <h1 className="mt-2.5 text-xl sm:text-2xl font-bold text-foreground text-balance">
                    Đặt lịch hẹn trực tuyến đa Thương hiệu (Brand)
                  </h1>
                  <p className="mt-1 text-sm text-muted leading-relaxed text-pretty">
                    Chọn Đối tác kinh doanh bạn muốn trải nghiệm, sau đó chọn Gói dịch vụ tương ứng (có thể bỏ trống để tư vấn trực tiếp tại cơ sở).
                  </p>
                </div>

                {serverError && (
                  <div
                    role="alert"
                    className="mt-5 rounded-xl border border-rose-500/40 bg-rose-950/60 p-3.5 flex items-start gap-2.5 text-sm text-rose-200"
                  >
                    <AlertCircle className="size-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{serverError}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                  {/* 1. Chọn Đối tác kinh doanh */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        id={businessLabelId}
                        htmlFor={businessFieldId}
                        className="inline-flex items-center gap-1.5 w-fit cursor-pointer text-sm font-semibold text-foreground"
                      >
                        <Building2 className="size-4 text-primary shrink-0" aria-hidden="true" />
                        <span>1. Chọn Đối tác kinh doanh</span>
                      </label>
                      <span className="text-xs font-medium text-teal-300 tabular-nums">
                        {businesses.length} đối tác xác thực
                      </span>
                    </div>
                    <CustomSelect
                      id={businessFieldId}
                      labelId={businessLabelId}
                      value={selectedBusiness?.id || ''}
                      options={businessOptions}
                      onChange={handleBusinessChange}
                    />
                  </div>

                  {/* 2. Chọn Gói dịch vụ của Đối tác đang chọn (Có thể bỏ trống) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        id={serviceLabelId}
                        htmlFor={serviceId}
                        className="block w-fit cursor-pointer text-sm font-semibold text-foreground"
                      >
                        2. Gói dịch vụ của {selectedBusiness?.name || 'Đối tác'}
                      </label>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-300 whitespace-nowrap">
                        Có thể bỏ trống
                      </span>
                    </div>
                    <CustomSelect
                      id={serviceId}
                      labelId={serviceLabelId}
                      value={formData.treatment}
                      options={serviceOptions}
                      onChange={(val) => setFormData({ ...formData, treatment: val })}
                    />
                  </div>

                  <hr className="border-white/10 my-2" />

                  {/* 3. Họ và tên */}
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
                      className={`w-full h-11 md:h-10 rounded-xl border bg-surface px-4 text-base md:text-sm text-foreground placeholder:text-muted outline-none transition-colors ${fieldErrors.name ? 'border-rose-500' : 'border-border-strong focus:border-focus'
                        }`}
                    />
                    {fieldErrors.name && (
                      <p className="text-xs text-rose-400">{fieldErrors.name}</p>
                    )}
                  </div>

                  {/* 4. Số điện thoại liên hệ */}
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
                      className={`w-full h-11 md:h-10 rounded-xl border bg-surface px-4 text-base md:text-sm text-foreground placeholder:text-muted outline-none transition-colors tabular-nums ${fieldErrors.phone ? 'border-rose-500' : 'border-border-strong focus:border-focus'
                        }`}
                    />
                    {fieldErrors.phone && (
                      <p className="text-xs text-rose-400">{fieldErrors.phone}</p>
                    )}
                  </div>

                  {/* 5. Ngày & Khung giờ hẹn */}
                  <div className="pt-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        id={dateLabelId}
                        htmlFor={dateId}
                        className="w-fit cursor-pointer text-sm font-medium text-foreground whitespace-nowrap"
                      >
                        Ngày hẹn dự kiến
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <CustomDatePicker
                        id={dateId}
                        labelId={dateLabelId}
                        value={formData.appointmentDate}
                        minIso={minDateIso}
                        onChange={(iso) => setFormData({ ...formData, appointmentDate: iso })}
                      />

                      <div>
                        <span id={timeLabelId} className="sr-only">
                          Khung giờ hẹn
                        </span>
                        <CustomSelect
                          id={timeId}
                          labelId={timeLabelId}
                          value={formData.appointmentTime}
                          options={TIME_SLOTS}
                          icon={Clock}
                          onChange={(val) => setFormData({ ...formData, appointmentTime: val })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 6. Mã giới thiệu / Voucher */}
                  <div className="pt-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor={refInputId} className="w-fit cursor-pointer text-sm font-medium text-foreground">
                        Mã giới thiệu / Voucher CTV
                      </label>
                      <span className="text-xs text-muted whitespace-nowrap">Không bắt buộc</span>
                    </div>
                    <input
                      id={refInputId}
                      type="text"
                      value={refCode}
                      onChange={(e) => {
                        setRefCode(e.target.value.toUpperCase());
                        if (partner) setPartner(null);
                      }}
                      placeholder="Ví dụ: P102 hoặc TMG500K"
                      className="w-full h-11 md:h-10 rounded-xl border border-border-strong bg-surface px-4 text-base md:text-sm font-mono text-foreground placeholder:font-sans placeholder:text-muted outline-none transition-colors focus:border-focus"
                    />
                  </div>

                  {/* 7. Ghi chú yêu cầu */}
                  <div className="pt-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor={noteId} className="w-fit cursor-pointer text-sm font-medium text-foreground">
                        Ghi chú yêu cầu
                      </label>
                      <span className="text-xs text-muted whitespace-nowrap">Không bắt buộc</span>
                    </div>
                    <textarea
                      id={noteId}
                      rows={3}
                      value={formData.note}
                      onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                      placeholder={notePlaceholder}
                      className="w-full rounded-xl border border-border-strong bg-surface px-4 py-2.5 text-base md:text-sm text-foreground placeholder:text-muted outline-none transition-colors focus:border-focus"
                    />
                  </div>

                  <input type="hidden" name="ref" value={refCode} />

                  <div className="pt-2">
                    <button
                      type="submit"
                      aria-disabled={submitting || undefined}
                      aria-busy={submitting || undefined}
                      onClick={(e) => {
                        if (submitting || e.detail > 1) e.preventDefault();
                      }}
                      className={`relative inline-flex min-h-11 md:min-h-10 w-full items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-950 whitespace-nowrap outline-none hover:bg-slate-200 transition-colors shadow-xl ${submitting ? 'cursor-progress' : ''
                        }`}
                    >
                      <span className={submitting ? 'invisible' : ''}>
                        Xác nhận đặt lịch tại {selectedBusiness?.name || 'OneTouch'}
                      </span>
                      {submitting && (
                        <Loader2
                          className="absolute inset-0 m-auto size-4 animate-spin text-slate-950 motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                      )}
                    </button>

                    <p className="mt-2.5 text-xs text-muted text-center text-pretty">
                      Bảo mật thông tin khách hàng · Đồng bộ lịch hẹn tức thì trên nền tảng OneTouch.
                    </p>
                  </div>
                </form>
              </section>

              {/* Cột phải: Tóm tắt lịch hẹn & Thông tin Đối tác đang chọn (5 cột) */}
              <aside className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
                {(partner || refCode.trim()) && (
                  <div className="rounded-2xl border border-teal-500/30 bg-primary-light p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <div className="size-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                        <ShieldCheck className="size-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                          Đã kích hoạt mã ưu đãi
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-foreground">
                          Mã giới thiệu:{' '}
                          <span className="font-mono text-[#f5d78e]">
                            #{partner ? partner.code : refCode.trim().toUpperCase()}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-foreground/80 leading-relaxed text-pretty">
                          Quyền lợi ưu đãi được tự động gắn kèm khi bạn hoàn tất đặt lịch trên OneTouch.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tóm tắt lịch hẹn đang chọn */}
                <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3.5">
                  <h2 className="text-base font-semibold text-foreground">
                    Tóm tắt lịch hẹn
                  </h2>

                  <dl className="space-y-2.5 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-muted shrink-0">Đối tác</dt>
                      <dd className="font-semibold text-foreground text-right truncate">
                        {selectedBusiness?.name || '—'}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-muted shrink-0">Gói dịch vụ</dt>
                      <dd className="font-medium text-foreground text-right">
                        {formData.treatment.trim() || (
                          <span className="text-slate-400 italic">Để trống (Tư vấn trực tiếp)</span>
                        )}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted shrink-0">Thời gian</dt>
                      <dd className="font-medium text-foreground text-right tabular-nums whitespace-nowrap">
                        {formData.appointmentTime} · {formatViDate(formData.appointmentDate)}
                      </dd>
                    </div>
                    <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-3">
                      <dt className="text-muted shrink-0">Chi phí dự kiến</dt>
                      <dd className="font-bold text-teal-300 tabular-nums whitespace-nowrap">
                        {selectedServiceObj
                          ? formatVnd(selectedServiceObj.defaultPrice)
                          : 'Báo giá tại cơ sở'}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Thông tin Đối tác đang chọn */}
                {selectedBusiness && (
                  <div className="glass-panel rounded-2xl overflow-hidden text-xs sm:text-sm">
                    {selectedBusiness.coverImageUrl && (
                      <div className="aspect-[16/8] w-full bg-slate-900 overflow-hidden">
                        <img
                          src={selectedBusiness.coverImageUrl}
                          alt={selectedBusiness.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = '/hhdental/hero-implant.webp';
                          }}
                        />
                      </div>
                    )}
                    <div className="p-4 sm:p-5 space-y-2.5">
                      <div>
                        <h2 className="text-base font-semibold text-foreground">
                          {selectedBusiness.name}
                        </h2>
                        {selectedBusiness.tagline && (
                          <p className="text-xs text-[#f5d78e] mt-0.5">{selectedBusiness.tagline}</p>
                        )}
                      </div>
                      <div className="flex items-start gap-2.5 text-foreground/85">
                        <MapPin className="size-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{activeAddress}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-foreground/85 tabular-nums">
                        <Clock className="size-4 text-primary shrink-0" aria-hidden="true" />
                        <span>{activeHours}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-foreground/85 tabular-nums">
                        <Phone className="size-4 text-primary shrink-0" aria-hidden="true" />
                        <span>{activePhone}</span>
                      </div>
                      {selectedBusiness.metadata?.license && (
                        <p className="pt-2 border-t border-white/10 text-xs text-muted truncate">
                          GPHĐ Sở Y Tế: <span className="font-mono">{selectedBusiness.metadata.license}</span>
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </aside>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
