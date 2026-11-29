import React, { useState, useEffect, useRef, useId } from 'react';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { createUnifiedBooking } from '../../../services/onehubService.js';
import { formatVnd } from './BusinessCard.jsx';

const DEFAULT_TIME_SLOTS = [
  { value: '08:30', label: '08:30 (Sáng)' },
  { value: '09:30', label: '09:30 (Sáng)' },
  { value: '10:30', label: '10:30 (Sáng)' },
  { value: '14:00', label: '14:00 (Chiều)' },
  { value: '15:30', label: '15:30 (Chiều)' },
  { value: '17:30', label: '17:30 (Ngoài giờ)' },
  { value: '19:00', label: '19:00 (Tối)' },
  { value: '20:00', label: '20:00 (Tối)' },
];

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
  if (!isoStr) return 'Chọn ngày';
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

function MinimalSelect({ id, labelId, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const selected = options.find((o) => o.value === value) || options[0];

  return (
    <div ref={wrapRef} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
        className={`flex h-11 md:h-10 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 text-left text-base md:text-sm text-zinc-900 outline-none transition-colors ${
          open ? 'border-zinc-900' : 'border-zinc-200'
        }`}
      >
        <span className="truncate tabular-nums">{selected?.label || value}</span>
        <ChevronDown
          className={`size-4 shrink-0 text-zinc-500 transition-[transform,rotate] duration-150 ${
            open ? 'rotate-180 text-zinc-900' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <div
        role="listbox"
        aria-hidden={!open}
        className={`absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-2xl border border-zinc-200 bg-white p-1 shadow-popover origin-top transition-[opacity,transform,scale,translate] ${
          open
            ? 'visible opacity-100 scale-100 translate-y-0 duration-150 ease-out pointer-events-auto'
            : 'invisible opacity-0 scale-95 -translate-y-1 duration-100 ease-in pointer-events-none'
        }`}
      >
        <div className="max-h-64 overflow-y-auto flex flex-col gap-1">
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
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm outline-none transition-colors ${
                  isSelected
                    ? 'bg-zinc-100 font-medium text-zinc-950'
                    : 'text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {opt.priceLabel && (
                  <span className="text-xs font-medium text-zinc-500 tabular-nums shrink-0">
                    {opt.priceLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MinimalDatePicker({ id, labelId, value, minIso, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const parsed = value ? value.split('-').map(Number) : null;
  const [viewYear, setViewYear] = useState(parsed?.[0] || new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState((parsed?.[1] || new Date().getMonth() + 1) - 1);

  useEffect(() => {
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const cells = buildCalendarCells(viewYear, viewMonth);

  return (
    <div ref={wrapRef} className="relative">
      <button
        id={id}
        type="button"
        aria-labelledby={labelId}
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
        className={`flex h-11 md:h-10 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 text-left text-base md:text-sm text-zinc-900 tabular-nums outline-none transition-colors ${
          open ? 'border-zinc-900' : 'border-zinc-200'
        }`}
      >
        <span>{formatViDate(value)}</span>
        <CalendarIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
      </button>

      <div
        role="dialog"
        aria-label="Chọn ngày"
        aria-hidden={!open}
        className={`absolute left-0 top-[calc(100%+6px)] z-50 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-popover origin-top-left transition-[opacity,transform,scale,translate] ${
          open
            ? 'visible opacity-100 scale-100 translate-y-0 duration-150 ease-out pointer-events-auto'
            : 'invisible opacity-0 scale-95 -translate-y-1 duration-100 ease-in pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-sm font-semibold text-zinc-900 tabular-nums">
            {MONTH_NAMES[viewMonth]}, {viewYear}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={() => {
                if (viewMonth === 0) {
                  setViewMonth(11);
                  setViewYear((y) => y - 1);
                } else setViewMonth((m) => m - 1);
              }}
              className="inline-flex size-8 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 outline-none"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={() => {
                if (viewMonth === 11) {
                  setViewMonth(0);
                  setViewYear((y) => y + 1);
                } else setViewMonth((m) => m + 1);
              }}
              className="inline-flex size-8 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 outline-none"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 mb-1 text-center text-xs font-medium text-zinc-500">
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
            return (
              <button
                key={cell.iso}
                type="button"
                disabled={isDisabled}
                tabIndex={open && !isDisabled ? 0 : -1}
                onClick={() => {
                  onChange(cell.iso);
                  setOpen(false);
                }}
                className={`h-9 w-full rounded-xl text-xs tabular-nums outline-none transition-colors ${
                  isDisabled
                    ? 'text-zinc-300 cursor-not-allowed'
                    : isSelected
                      ? 'bg-zinc-950 text-white font-semibold'
                      : cell.inMonth
                        ? 'text-zinc-900 hover:bg-zinc-100'
                        : 'text-zinc-400 hover:bg-zinc-50'
                }`}
              >
                {cell.day}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function BookingWidget({
  business,
  preselectedServiceId = '',
  initialRefCode = '',
  currentUser = null,
  onBookingCompleted,
}) {
  const nameId = useId();
  const phoneId = useId();
  const serviceFieldId = useId();
  const serviceLabelId = useId();
  const dateFieldId = useId();
  const dateLabelId = useId();
  const timeFieldId = useId();
  const timeLabelId = useId();
  const refInputId = useId();
  const noteFieldId = useId();

  const todayIso = toIsoDate(new Date());
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = toIsoDate(tomorrow);

  const services = business?.services || [];
  const defaultServiceId =
    preselectedServiceId && services.some((s) => s.id === preselectedServiceId)
      ? preselectedServiceId
      : services[0]?.id || '';

  const [form, setForm] = useState({
    name: currentUser?.fullName || '',
    phone: currentUser?.phone || '',
    serviceId: defaultServiceId,
    appointmentDate: tomorrowIso,
    appointmentTime: '09:30',
    refCode: initialRefCode || '',
    notes: '',
  });
  const [errors, setErrors] = useState({ name: '', phone: '' });
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completedBooking, setCompletedBooking] = useState(null);

  useEffect(() => {
    if (preselectedServiceId && services.some((s) => s.id === preselectedServiceId)) {
      setForm((prev) => ({ ...prev, serviceId: preselectedServiceId }));
    }
  }, [preselectedServiceId, services]);

  useEffect(() => {
    if (initialRefCode) {
      setForm((prev) => ({ ...prev, refCode: initialRefCode }));
    }
  }, [initialRefCode]);

  const serviceOptions = services.map((s) => ({
    value: s.id,
    label: s.name,
    priceLabel: formatVnd(s.defaultPrice),
  }));

  const selectedServiceObj = services.find((s) => s.id === form.serviceId) || services[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setServerError('');

    const nextErr = { name: '', phone: '' };
    if (!form.name.trim()) nextErr.name = 'Chưa nhập họ và tên';
    const digits = form.phone.replace(/\D/g, '');
    if (!form.phone.trim()) nextErr.phone = 'Chưa nhập số điện thoại';
    else if (digits.length < 9 || digits.length > 11) nextErr.phone = 'Cần từ 9 đến 11 chữ số';

    setErrors(nextErr);
    if (nextErr.name || nextErr.phone) return;

    setSubmitting(true);
    const res = await createUnifiedBooking({
      businessId: business.id,
      serviceId: selectedServiceObj?.id,
      serviceName: selectedServiceObj?.name,
      customerUser: currentUser,
      customerName: form.name,
      customerPhone: form.phone,
      customerEmail: currentUser?.email || '',
      appointmentDate: form.appointmentDate,
      appointmentTime: form.appointmentTime,
      notes: form.notes,
      referralCode: form.refCode,
    });
    setSubmitting(false);

    if (!res.success) {
      setServerError(res.error);
      return;
    }

    setCompletedBooking(res);
    confetti({ particleCount: 60, spread: 65, origin: { y: 0.6 } });
    if (onBookingCompleted) onBookingCompleted(res);
  };

  if (completedBooking) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="size-9 rounded-full bg-emerald-500/10 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-bold text-zinc-950">
              Đặt lịch thành công tại {business.name}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500">
              {business.legacyCrmMode === 'hh_dental_customers'
                ? 'Đã đồng bộ trực tiếp sang hệ thống Lễ tân HH Dental CRM.'
                : 'Cơ sở đã nhận lịch hẹn và sẽ xác nhận sớm nhất.'}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-xs text-zinc-500 block">Mã đặt lịch ONE HUB</span>
            <span className="mt-0.5 block text-lg font-bold font-mono text-zinc-950 tabular-nums">
              {completedBooking.bookingCode}
            </span>
            <span className="mt-1 block text-xs text-zinc-600 truncate">
              {selectedServiceObj?.name} · {form.appointmentTime} ({formatViDate(form.appointmentDate)})
            </span>
            {completedBooking.partnerCode && (
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-mono font-medium text-zinc-800">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                <span>Mã giới thiệu: #{completedBooking.partnerCode}</span>
              </span>
            )}
          </div>

          <div className="p-2 bg-white rounded-xl border border-zinc-200 shrink-0">
            <QRCodeSVG
              value={`ONEHUB:${completedBooking.bookingCode}:${form.phone}`}
              size={72}
              level="M"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCompletedBooking(null)}
          className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50 outline-none transition-colors"
        >
          Đặt thêm lịch hẹn khác
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-6">
      <div className="pb-4 border-b border-zinc-100">
        <h3 className="text-base font-bold text-zinc-950">Đặt lịch trực tuyến</h3>
        <p className="mt-0.5 text-xs text-zinc-500">
          Giữ lịch nhanh tại {business.name} · Xác nhận tức thì
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2 text-xs text-red-700"
        >
          <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
        <div className="space-y-1">
          <label htmlFor={nameId} className="block w-fit cursor-pointer text-sm font-medium text-zinc-900">
            Họ và tên
          </label>
          <input
            id={nameId}
            type="text"
            value={form.name}
            onChange={(e) => {
              setForm({ ...form, name: e.target.value });
              if (errors.name) setErrors((p) => ({ ...p, name: '' }));
            }}
            placeholder="Nguyễn Văn An"
            className={`w-full h-11 md:h-10 rounded-xl border bg-white px-3.5 text-base md:text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors ${
              errors.name ? 'border-red-500' : 'border-zinc-200 focus:border-zinc-900'
            }`}
          />
          <p className="min-h-4 text-xs text-red-600">{errors.name}</p>
        </div>

        <div className="space-y-1">
          <label htmlFor={phoneId} className="block w-fit cursor-pointer text-sm font-medium text-zinc-900">
            Số điện thoại
          </label>
          <input
            id={phoneId}
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={(e) => {
              setForm({ ...form, phone: e.target.value });
              if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
            }}
            placeholder="0912 345 678"
            className={`w-full h-11 md:h-10 rounded-xl border bg-white px-3.5 text-base md:text-sm text-zinc-900 placeholder:text-zinc-400 tabular-nums outline-none transition-colors ${
              errors.phone ? 'border-red-500' : 'border-zinc-200 focus:border-zinc-900'
            }`}
          />
          <p className="min-h-4 text-xs text-red-600">{errors.phone}</p>
        </div>

        {serviceOptions.length > 0 && (
          <div className="space-y-1.5">
            <label
              id={serviceLabelId}
              htmlFor={serviceFieldId}
              className="block w-fit cursor-pointer text-sm font-medium text-zinc-900"
            >
              Chọn dịch vụ
            </label>
            <MinimalSelect
              id={serviceFieldId}
              labelId={serviceLabelId}
              value={form.serviceId}
              options={serviceOptions}
              onChange={(val) => setForm({ ...form, serviceId: val })}
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label
            id={dateLabelId}
            htmlFor={dateFieldId}
            className="block w-fit cursor-pointer text-sm font-medium text-zinc-900"
          >
            Ngày hẹn
          </label>
          <MinimalDatePicker
            id={dateFieldId}
            labelId={dateLabelId}
            value={form.appointmentDate}
            minIso={todayIso}
            onChange={(iso) => setForm({ ...form, appointmentDate: iso })}
          />
        </div>

        <div className="space-y-1.5">
          <label
            id={timeLabelId}
            htmlFor={timeFieldId}
            className="block w-fit cursor-pointer text-sm font-medium text-zinc-900"
          >
            Khung giờ
          </label>
          <MinimalSelect
            id={timeFieldId}
            labelId={timeLabelId}
            value={form.appointmentTime}
            options={DEFAULT_TIME_SLOTS}
            onChange={(val) => setForm({ ...form, appointmentTime: val })}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={refInputId} className="w-fit cursor-pointer text-sm font-medium text-zinc-900">
              Mã giới thiệu / Voucher
            </label>
            <span className="text-xs text-zinc-400">Không bắt buộc</span>
          </div>
          <input
            id={refInputId}
            type="text"
            value={form.refCode}
            onChange={(e) => setForm({ ...form, refCode: e.target.value.toUpperCase() })}
            placeholder="Ví dụ: P102"
            className="w-full h-11 md:h-10 rounded-xl border border-zinc-200 bg-white px-3.5 text-base md:text-sm font-mono text-zinc-900 placeholder:font-sans placeholder:text-zinc-400 outline-none transition-colors focus:border-zinc-900"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={noteFieldId} className="w-fit cursor-pointer text-sm font-medium text-zinc-900">
              Ghi chú yêu cầu
            </label>
            <span className="text-xs text-zinc-400">Không bắt buộc</span>
          </div>
          <textarea
            id={noteFieldId}
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Yêu cầu khung giờ hoặc chi tiết thêm..."
            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-base md:text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors focus:border-zinc-900"
          />
        </div>

        {selectedServiceObj && (
          <div className="pt-2 flex items-center justify-between text-sm">
            <span className="text-zinc-500">Chi phí dự kiến</span>
            <span className="font-bold text-zinc-950 tabular-nums">
              {formatVnd(selectedServiceObj.defaultPrice)}
            </span>
          </div>
        )}

        <button
          type="submit"
          aria-disabled={submitting || undefined}
          className="relative inline-flex min-h-11 md:min-h-10 w-full items-center justify-center rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white outline-none hover:bg-zinc-800 transition-colors"
        >
          <span className={submitting ? 'invisible' : ''}>Xác nhận đặt lịch</span>
          {submitting && (
            <Loader2 className="absolute inset-0 m-auto size-4 animate-spin" aria-hidden="true" />
          )}
        </button>
      </form>
    </div>
  );
}
