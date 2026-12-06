import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Phone,
  ArrowRight,
  UserCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useOneHub } from '../../../context/OneHubContext.jsx';
import {
  getOrCreateSupportThread,
  sendCustomerSupportMessage,
  updateSupportCustomerContact,
  markSupportThreadRead,
} from '../../../services/onehubService.js';
import OneHubLogo from './OneHubLogo.jsx';

const SESSION_STORAGE_KEY = 'tmg_live_support_session_v1';

const QUICK_PROMPTS = [
  'Khám răng & chụp CT 3D 0đ',
  'Bảng giá dịch vụ',
  'Địa chỉ & Giờ mở cửa',
  'Ưu đãi mã giới thiệu CTV',
  'Gặp tư vấn viên trực tiếp',
];

const ROUTE_LABELS = {
  home: 'Trang chủ',
  explore: 'Khám phá dịch vụ',
  'dental-vertical': 'Nha khoa HH Dental',
  'category-vertical': 'Chuyên trang ngành',
  'business-profile': 'Hồ sơ đối tác',
  booking: 'Đặt lịch hẹn',
  blog: 'Blog kiến thức',
  'blog-post': 'Bài viết Blog',
  account: 'Tài khoản',
};

function getSessionId() {
  if (typeof window === 'undefined') return 'guest-ssr';
  try {
    let existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!existing) {
      existing = `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      window.localStorage.setItem(SESSION_STORAGE_KEY, existing);
    }
    return existing;
  } catch {
    return 'guest-local';
  }
}

export default function LiveSupportWidget({
  currentRoute = 'home',
  activeCategorySlug = '',
  onNavigate,
}) {
  const { user, refreshEcosystem, version } = useOneHub();
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId] = useState(() => getSessionId());
  const [thread, setThread] = useState(null);
  const [draft, setDraft] = useState('');
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [errorText, setErrorText] = useState('');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const routeLabel =
    activeCategorySlug && currentRoute === 'category-vertical'
      ? `Chuyên mục ${activeCategorySlug}`
      : ROUTE_LABELS[currentRoute] || 'Trang chủ';

  // Sync thread on mount, ecosystem version updates, and cross-tab localStorage changes
  useEffect(() => {
    const syncThread = () => {
      const current = getOrCreateSupportThread({
        sessionId,
        customerName: user?.fullName || '',
        customerPhone: user?.phone || '',
        routeContext: routeLabel,
      });
      setThread({ ...current, messages: [...(current.messages || [])] });
    };

    syncThread();
    const onStorage = (e) => {
      if (!e.key || e.key.includes('ecosystem_state')) {
        syncThread();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [sessionId, user?.fullName, user?.phone, routeLabel, version]);

  // Pre-fill contact inputs if user logs in
  useEffect(() => {
    if (user?.fullName && !contactName) setContactName(user.fullName);
    if (user?.phone && !contactPhone) setContactPhone(user.phone);
  }, [user, contactName, contactPhone]);

  // Auto-scroll to bottom & mark read when opened
  useEffect(() => {
    if (isOpen) {
      if (thread?.unreadForCustomer) {
        const updated = markSupportThreadRead({ sessionId, viewer: 'customer' });
        if (updated) setThread({ ...updated, messages: [...(updated.messages || [])] });
      }
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        inputRef.current?.focus();
      }, 60);
    }
  }, [isOpen, thread?.messages?.length, thread?.unreadForCustomer, sessionId]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const handleSend = (customText) => {
    const textToSend = typeof customText === 'string' ? customText : draft;
    if (!textToSend.trim()) return;
    setErrorText('');

    try {
      const updated = sendCustomerSupportMessage({
        sessionId,
        text: textToSend,
        customerName: user?.fullName || contactName,
        customerPhone: user?.phone || contactPhone,
        routeContext: routeLabel,
      });
      setThread({ ...updated, messages: [...(updated.messages || [])] });
      if (typeof customText !== 'string') setDraft('');
      refreshEcosystem();
    } catch (err) {
      setErrorText(err.message);
    }
  };

  const handleSaveContact = (e) => {
    e.preventDefault();
    setErrorText('');
    try {
      const updated = updateSupportCustomerContact({
        sessionId,
        customerName: contactName || user?.fullName || 'Khách hàng',
        customerPhone: contactPhone,
      });
      setThread({ ...updated, messages: [...(updated.messages || [])] });
      setShowContactForm(false);
      refreshEcosystem();
    } catch (err) {
      setErrorText(err.message);
    }
  };

  // Raise button on mobile when vertical pages render a fixed bottom CTA bar
  const hasMobileBottomCta =
    currentRoute === 'dental-vertical' || currentRoute === 'category-vertical';
  const positionClass = hasMobileBottomCta
    ? 'bottom-20 md:bottom-6 right-4 sm:right-6'
    : 'bottom-5 sm:bottom-6 right-4 sm:right-6';

  const hasUnread = Boolean(thread?.unreadForCustomer);

  return (
    <div className={`fixed z-40 ${positionClass} flex flex-col items-end`}>
      {/* Chat Panel */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="Hỗ trợ trực tuyến Toàn Mỹ Group"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[392px] max-h-[min(600px,calc(100vh-7.5rem))] flex flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0B111E]/95 backdrop-blur-2xl text-slate-100 shadow-2xl"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#11192C] via-[#0F172A] to-[#162038] px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <OneHubLogo variant="light" size={36} />
                <span
                  className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-emerald-400 ring-2 ring-[#0F172A]"
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  Live Support · Toàn Mỹ Group
                </p>
                <p className="text-[11px] text-emerald-300 font-medium flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                  <span>Trực tuyến 24/7 · Phản hồi tức thì</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href="tel:0938033032"
                title="Gọi Hotline 0938 033 032"
                className="inline-flex h-8 items-center gap-1 rounded-full border border-teal-500/35 bg-teal-500/15 hover:bg-teal-500/25 px-2.5 text-[11px] font-semibold text-teal-200 transition-colors"
              >
                <Phone className="size-3" aria-hidden="true" />
                <span>Gọi</span>
              </a>
              <a
                href="https://zalo.me/0938033032"
                target="_blank"
                rel="noopener noreferrer"
                title="Chat Zalo trực tiếp"
                className="inline-flex h-8 items-center rounded-full border border-sky-500/35 bg-sky-500/15 hover:bg-sky-500/25 px-2.5 text-[11px] font-semibold text-sky-200 transition-colors"
              >
                Zalo
              </a>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Thu gọn cửa sổ hỗ trợ"
                className="inline-flex size-8 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white outline-none transition-colors"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Quick Contact Capture Strip */}
          <div className="px-4 py-2 bg-black/35 border-b border-white/10 text-xs">
            {thread?.customerPhone ? (
              <div className="flex items-center justify-between gap-2 text-emerald-300">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    Đã kết nối: <strong>{thread.customerName}</strong> ({thread.customerPhone})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowContactForm((p) => !p)}
                  className="text-[11px] text-slate-400 hover:text-white underline shrink-0"
                >
                  Đổi SĐT
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-300 inline-flex items-center gap-1.5">
                  <UserCheck className="size-3.5 text-[#FF5722] shrink-0" aria-hidden="true" />
                  <span>Cần chuyên viên gọi tư vấn trong 3 phút?</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowContactForm((p) => !p)}
                  className="font-semibold text-[#FF7849] hover:text-white shrink-0"
                >
                  {showContactForm ? 'Ẩn' : 'Để lại SĐT →'}
                </button>
              </div>
            )}

            {showContactForm && (
              <form onSubmit={handleSaveContact} className="mt-2.5 grid grid-cols-12 gap-1.5">
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Tên của bạn"
                  className="col-span-5 h-8 rounded-lg border border-white/15 bg-[#090D14] px-2.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                />
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Số điện thoại *"
                  className="col-span-5 h-8 rounded-lg border border-white/15 bg-[#090D14] px-2.5 text-xs text-white tabular-nums placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                />
                <button
                  type="submit"
                  className="col-span-2 h-8 rounded-lg bg-[#FF5722] hover:bg-[#F4511E] text-xs font-bold text-white transition-colors"
                >
                  Lưu
                </button>
              </form>
            )}
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 min-h-[240px] max-h-[340px] scrollbar-clean">
            {(thread?.messages || []).map((msg) => {
              const isCustomer = msg.sender === 'customer';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                >
                  {!isCustomer && (
                    <span className="mb-1 px-1 text-[11px] font-medium text-slate-400 flex items-center gap-1">
                      {msg.sender === 'bot' && (
                        <Sparkles className="size-3 text-teal-300" aria-hidden="true" />
                      )}
                      <span>{msg.senderName || 'CSKH Toàn Mỹ Group'}</span>
                    </span>
                  )}

                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                      isCustomer
                        ? 'bg-[#FF5722] text-white rounded-br-sm shadow-md'
                        : 'bg-white/[0.07] border border-white/10 text-slate-100 rounded-bl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>

                    {msg.ctaRoute && msg.ctaLabel && onNavigate && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpen(false);
                          onNavigate(msg.ctaRoute);
                        }}
                        className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-slate-950 hover:bg-slate-200 transition-colors"
                      >
                        <span>{msg.ctaLabel}</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <span className="mt-1 px-1 text-[10px] text-slate-500 tabular-nums">
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : ''}
                  </span>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {errorText && (
            <div className="px-4 py-1.5 bg-rose-950/70 border-t border-rose-500/30 text-[11px] text-rose-200">
              {errorText}
            </div>
          )}

          {/* Quick Suggestion Chips */}
          <div className="px-3.5 pt-2.5 pb-1.5 border-t border-white/10 flex items-center gap-1.5 overflow-x-auto scrollbar-clean">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="shrink-0 rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/15 px-3 py-1 text-[11px] font-medium text-slate-200 whitespace-nowrap transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 flex items-center gap-2 bg-[#080C15]"
          >
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Nhập câu hỏi hoặc SĐT cần tư vấn..."
              className="flex-1 h-10 rounded-full border border-white/15 bg-white/[0.06] px-4 text-base sm:text-xs text-white placeholder:text-slate-400 outline-none focus:border-[#FF5722]"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Gửi tin nhắn"
              className="inline-flex size-10 items-center justify-center rounded-full bg-[#FF5722] hover:bg-[#F4511E] disabled:opacity-40 disabled:pointer-events-none text-white shadow-lg transition-colors shrink-0"
            >
              <Send className="size-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Bottom-Corner Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Đóng Live Support' : 'Mở Live Support hỗ trợ khách hàng'}
        className="group relative inline-flex h-12 sm:h-13 items-center gap-2.5 rounded-full border border-white/20 bg-gradient-to-r from-[#FF5722] to-[#F4511E] px-4 sm:px-5 text-white shadow-[0_12px_32px_-6px_rgba(255,87,34,0.6)] hover:brightness-110 active:scale-[0.98] outline-none transition-all"
      >
        {hasUnread && !isOpen && (
          <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-emerald-400 text-[10px] font-extrabold text-slate-950 ring-2 ring-[#090D14]">
            !
          </span>
        )}

        <span className="relative flex items-center justify-center">
          {isOpen ? (
            <X className="size-5 shrink-0" aria-hidden="true" />
          ) : (
            <>
              <MessageCircle className="size-5 shrink-0" aria-hidden="true" />
              <span
                className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-emerald-300 ring-2 ring-[#FF5722]"
                aria-hidden="true"
              />
            </>
          )}
        </span>

        <span className="text-xs sm:text-sm font-bold tracking-tight whitespace-nowrap">
          {isOpen ? 'Thu gọn' : 'Live Support'}
        </span>
      </button>
    </div>
  );
}
