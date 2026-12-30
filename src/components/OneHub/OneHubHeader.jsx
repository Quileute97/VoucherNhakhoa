import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  User,
  ChevronDown,
  Shield,
  LogOut,
  Building2,
  Sparkles,
} from 'lucide-react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import { ROLE_LABELS } from '../../data/onehubSeed.js';
import OneHubLogo from './shared/OneHubLogo.jsx';

export default function OneHubHeader({
  currentRoute,
  activeCategorySlug = '',
  onNavigate,
}) {
  const { user, logout, categories } = useOneHub();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const go = (route, options = {}) => {
    setMobileOpen(false);
    setUserMenuOpen(false);
    onNavigate(route, options);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#090D14]/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 h-16 flex items-center justify-between gap-3">
          {/* Toàn Mỹ Group Brand Identity */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              go('home');
            }}
            className="flex items-center gap-2.5 outline-none min-w-0 shrink-0"
          >
            <OneHubLogo variant="light" size={36} />
            <div className="min-w-0">
              <span className="block text-sm font-extrabold tracking-tight text-white truncate">
                Toàn Mỹ Group
              </span>
              <span className="hidden 2xl:block text-xs text-white/55 truncate">
                Một điểm chạm. Mọi trải nghiệm.
              </span>
            </div>
          </a>

          {/* Single Unified Navigation (Trang chủ + 5 Chuyên mục + Khám phá) */}
          <nav
            aria-label="Điều hướng Toàn Mỹ Group"
            className="hidden lg:flex items-center gap-1 glass-pill rounded-full p-1 overflow-x-auto scrollbar-clean"
          >
            <button
              type="button"
              onClick={() => go('home')}
              className={`h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 outline-none transition-all ${currentRoute === 'home'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
            >
              Trang chủ
            </button>

            {categories.map((cat) => {
              const isCatActive =
                (currentRoute === 'dental-vertical' && cat.slug === 'dental-care') ||
                (currentRoute === 'category-vertical' && activeCategorySlug === cat.slug);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => go('category-vertical', { category: cat.slug })}
                  className={`h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 outline-none transition-all ${isCatActive
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                    }`}
                >
                  {cat.name}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => go('booking')}
              className={`h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 outline-none transition-all ${currentRoute === 'booking'
                ? 'bg-[#FF5722] text-white shadow-sm'
                : 'text-[#f5d78e] hover:text-white hover:bg-white/10'
                }`}
            >
              Đặt lịch
            </button>

            <button
              type="button"
              onClick={() => go('explore')}
              className={`h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 outline-none transition-all ${currentRoute === 'explore'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
            >
              Khám phá
            </button>

            <button
              type="button"
              onClick={() => go('blog')}
              className={`h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 outline-none transition-all ${currentRoute === 'blog' || currentRoute === 'blog-post'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
            >
              Blog
            </button>
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  onClick={() => setUserMenuOpen((p) => !p)}
                  className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap outline-none hover:bg-white/15 transition-colors"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName}
                      referrerPolicy="no-referrer"
                      className="size-6 rounded-full object-cover border border-white/25 shrink-0"
                    />
                  ) : (
                    <span className="size-6 rounded-full bg-[#FF5722] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                  )}
                  <span className="hidden sm:inline max-w-[130px] truncate">{user.fullName}</span>
                  <ChevronDown
                    className={`size-3.5 text-white/60 transition-[transform,rotate] duration-150 ${userMenuOpen ? 'rotate-180 text-white' : ''
                      }`}
                    aria-hidden="true"
                  />
                </button>

                <div
                  role="menu"
                  aria-hidden={!userMenuOpen}
                  className={`absolute right-0 top-[calc(100%+8px)] w-64 rounded-2xl border border-white/15 bg-[#0F172A]/95 backdrop-blur-xl p-1.5 shadow-popover origin-top-right transition-[opacity,transform,scale,translate] z-50 ${userMenuOpen
                    ? 'visible opacity-100 scale-100 translate-y-0 duration-150 ease-out pointer-events-auto'
                    : 'invisible opacity-0 scale-95 -translate-y-1 duration-100 ease-in pointer-events-none'
                    }`}
                >
                  <div className="px-3 py-2 border-b border-white/10">
                    <p className="text-sm font-semibold text-white truncate">{user.fullName}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {ROLE_LABELS[user.role] || user.role}
                    </p>
                  </div>

                  <div className="py-1 flex flex-col gap-1">
                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={userMenuOpen ? 0 : -1}
                      onClick={() => go('account')}
                      className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-slate-200 hover:bg-white/10 hover:text-white outline-none text-left"
                    >
                      <User className="size-4 shrink-0" aria-hidden="true" />
                      <span>Hồ sơ &amp; Lịch hẹn của tôi</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={userMenuOpen ? 0 : -1}
                      onClick={() => go('partner-portal')}
                      className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-slate-200 hover:bg-white/10 hover:text-white outline-none text-left"
                    >
                      <Building2 className="size-4 shrink-0 text-amber-300" aria-hidden="true" />
                      <span>Cổng Thương hiệu (Brand)</span>
                    </button>

                    {['super_admin', 'platform_admin'].includes(user.role) && (
                      <button
                        type="button"
                        role="menuitem"
                        tabIndex={userMenuOpen ? 0 : -1}
                        onClick={() => go('admin')}
                        className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-slate-200 hover:bg-white/10 hover:text-white outline-none text-left"
                      >
                        <Shield className="size-4 shrink-0" aria-hidden="true" />
                        <span>Quản trị Toàn Mỹ Group</span>
                      </button>
                    )}
                  </div>

                  <hr className="my-1 border-white/10" />
                  <button
                    type="button"
                    role="menuitem"
                    tabIndex={userMenuOpen ? 0 : -1}
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-rose-400 hover:bg-rose-500/10 outline-none text-left"
                  >
                    <LogOut className="size-4 shrink-0" aria-hidden="true" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>
            ) : (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  onClick={() => setUserMenuOpen((p) => !p)}
                  className="inline-flex min-h-9 items-center justify-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-slate-950 whitespace-nowrap outline-none hover:bg-slate-200 transition-colors shadow-lg"
                >
                  <User className="hidden sm:block size-3.5 shrink-0" aria-hidden="true" />
                  <span>Đăng nhập · Thương hiệu</span>
                  <ChevronDown
                    className={`size-3.5 text-slate-600 transition-[transform,rotate] duration-150 ${userMenuOpen ? 'rotate-180 text-slate-950' : ''
                      }`}
                    aria-hidden="true"
                  />
                </button>

                <div
                  role="menu"
                  aria-hidden={!userMenuOpen}
                  className={`absolute right-0 top-[calc(100%+8px)] w-64 rounded-2xl border border-white/15 bg-[#0F172A]/95 backdrop-blur-xl p-1.5 shadow-popover origin-top-right transition-[opacity,transform,scale,translate] z-50 ${userMenuOpen
                    ? 'visible opacity-100 scale-100 translate-y-0 duration-150 ease-out pointer-events-auto'
                    : 'invisible opacity-0 scale-95 -translate-y-1 duration-100 ease-in pointer-events-none'
                    }`}
                >
                  <div className="py-1 flex flex-col gap-1">
                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={userMenuOpen ? 0 : -1}
                      onClick={() => go('account')}
                      className="flex items-start gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-white/10 outline-none transition-colors"
                    >
                      <User className="size-4 shrink-0 text-[#FF7849] mt-0.5" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white">Đăng nhập / Đăng ký</p>
                        <p className="text-[11px] text-slate-400">Tài khoản Khách hàng &amp; Brand</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={userMenuOpen ? 0 : -1}
                      onClick={() => go('partner-portal')}
                      className="flex items-start gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-white/10 outline-none transition-colors"
                    >
                      <Building2 className="size-4 shrink-0 text-teal-300 mt-0.5" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white">Cổng Thương hiệu (Brand)</p>
                        <p className="text-[11px] text-slate-400">Dashboard tạo Landing Page</p>
                      </div>
                    </button>

                    <hr className="my-1 border-white/10" />

                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={userMenuOpen ? 0 : -1}
                      onClick={() => go('account', { mode: 'register', role: 'business_owner' })}
                      className="flex h-9 w-full items-center gap-2 rounded-xl bg-[#FF5722]/15 border border-[#FF5722]/35 px-3 text-xs font-bold text-[#FF9B7B] hover:bg-[#FF5722]/25 outline-none text-left transition-colors"
                    >
                      <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Đăng ký Thương hiệu mới</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((p) => !p)}
              className="lg:hidden inline-flex size-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white outline-none hover:bg-white/20"
            >
              {mobileOpen ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-50 lg:hidden ${mobileOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
          }`}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity ${mobileOpen ? 'opacity-100 duration-300' : 'opacity-0 duration-200'
            }`}
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu Toàn Mỹ Group"
          className={`absolute inset-y-0 right-0 w-full max-w-xs bg-[#0B111E] border-l border-white/10 shadow-modal flex flex-col transition-[transform,translate] ${mobileOpen ? 'translate-x-0 duration-300' : 'translate-x-full duration-200'
            }`}
        >
          <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <OneHubLogo variant="light" size={28} />
              <span className="text-base font-extrabold tracking-tight text-white">Toàn Mỹ Group</span>
            </div>
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => setMobileOpen(false)}
              className="inline-flex size-9 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white outline-none"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-1">
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => go('home')}
              className={`flex h-11 w-full items-center rounded-xl px-3.5 text-sm font-semibold text-left transition-colors ${currentRoute === 'home'
                ? 'bg-white text-slate-950'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
            >
              Trang chủ Toàn Mỹ Group
            </button>

            <p className="px-3.5 pt-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Chuyên mục dịch vụ
            </p>
            {categories.map((cat) => {
              const isCatActive =
                (currentRoute === 'dental-vertical' && cat.slug === 'dental-care') ||
                (currentRoute === 'category-vertical' && activeCategorySlug === cat.slug);
              return (
                <button
                  key={cat.id}
                  type="button"
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={() => go('category-vertical', { category: cat.slug })}
                  className={`flex h-11 w-full items-center rounded-xl px-3.5 text-sm font-medium text-left transition-colors ${isCatActive
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`}
                >
                  {cat.name}
                </button>
              );
            })}

            <hr className="my-2 border-white/10" />
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => go('booking')}
              className={`flex h-11 w-full items-center rounded-xl px-3.5 text-sm font-semibold text-left transition-colors ${currentRoute === 'booking'
                ? 'bg-[#FF5722] text-white'
                : 'text-[#f5d78e] hover:bg-white/10 hover:text-white'
                }`}
            >
              Đặt lịch đa đối tác
            </button>
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => go('explore')}
              className={`flex h-11 w-full items-center rounded-xl px-3.5 text-sm font-medium text-left transition-colors ${currentRoute === 'explore'
                ? 'bg-white text-slate-950 font-semibold'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
            >
              Khám phá tất cả dịch vụ
            </button>
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => go('blog')}
              className={`flex h-11 w-full items-center rounded-xl px-3.5 text-sm font-medium text-left transition-colors ${currentRoute === 'blog' || currentRoute === 'blog-post'
                ? 'bg-white text-slate-950 font-semibold'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
            >
              Blog kiến thức
            </button>
            <div className="pt-2 mt-2 border-t border-white/10 space-y-1.5">
              <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Tài khoản &amp; Thương hiệu (Brand)
              </p>
              <button
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => go('account')}
                className={`flex h-11 w-full items-center gap-2.5 rounded-xl px-3.5 text-sm font-semibold text-left transition-colors ${currentRoute === 'account'
                  ? 'bg-white text-slate-950'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
              >
                <User className="size-4 text-[#FF7849] shrink-0" aria-hidden="true" />
                <span>Đăng nhập / Đăng ký</span>
              </button>
              <button
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => go('partner-portal')}
                className={`flex h-11 w-full items-center gap-2.5 rounded-xl px-3.5 text-sm font-semibold text-left transition-colors ${currentRoute === 'partner-portal'
                  ? 'bg-white text-slate-950'
                  : 'text-teal-300 hover:bg-white/10 hover:text-white'
                  }`}
              >
                <Building2 className="size-4 shrink-0" aria-hidden="true" />
                <span>Cổng Thương hiệu (Brand)</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
