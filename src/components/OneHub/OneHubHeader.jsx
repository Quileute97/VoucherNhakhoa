import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  User,
  ChevronDown,
  Building2,
  Share2,
  Shield,
  LogOut,
  Stethoscope,
} from 'lucide-react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import { ROLE_LABELS } from '../../data/onehubSeed.js';
import OneHubLogo from './shared/OneHubLogo.jsx';

export default function OneHubHeader({ currentRoute, onNavigate }) {
  const { user, logout } = useOneHub();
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

  const scrollOrGoHome = (hash) => {
    setMobileOpen(false);
    if (currentRoute === 'home') {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      onNavigate('home');
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 90);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-zinc-200/80">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 h-16 flex items-center justify-between gap-3">
          {/* ONE HUB Brand Identity */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              go('home');
            }}
            className="flex items-center gap-2.5 outline-none min-w-0"
          >
            <OneHubLogo variant="dark" size={38} />
            <div className="min-w-0">
              <span className="block text-sm font-extrabold tracking-tight text-zinc-950 truncate">
                ONE HUB
              </span>
              <span className="hidden sm:block text-xs text-zinc-500 truncate">
                Một điểm chạm. Mọi trải nghiệm.
              </span>
            </div>
          </a>

          {/* Primary Navigation (Phase 2A) */}
          <nav aria-label="Điều hướng ONE HUB" className="hidden lg:flex items-center gap-1">
            <button
              type="button"
              onClick={() => go('home')}
              className={`min-h-10 px-3 rounded-xl text-sm font-medium whitespace-nowrap outline-none transition-colors ${
                currentRoute === 'home'
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
              }`}
            >
              Trang chủ
            </button>

            <button
              type="button"
              onClick={() => go('explore')}
              className={`min-h-10 px-3 rounded-xl text-sm font-medium whitespace-nowrap outline-none transition-colors ${
                currentRoute === 'explore'
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
              }`}
            >
              Khám phá dịch vụ
            </button>

            <button
              type="button"
              onClick={() => go('partner-portal')}
              className={`min-h-10 px-3 rounded-xl text-sm font-medium whitespace-nowrap outline-none transition-colors ${
                currentRoute === 'partner-portal'
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
              }`}
            >
              Doanh nghiệp
            </button>

            <button
              type="button"
              onClick={() => go('collaborator')}
              className={`min-h-10 px-3 rounded-xl text-sm font-medium whitespace-nowrap outline-none transition-colors ${
                currentRoute === 'collaborator'
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
              }`}
            >
              Cộng đồng &amp; CTV
            </button>

            <button
              type="button"
              onClick={() => scrollOrGoHome('#ve-onehub')}
              className="min-h-10 px-3 rounded-xl text-sm font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 whitespace-nowrap outline-none transition-colors"
            >
              Về chúng tôi
            </button>
          </nav>

          {/* Right Action Bar: Dental Vertical Shortcut + Login/Register or User Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => go('dental-vertical')}
              className="hidden xl:inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 whitespace-nowrap outline-none hover:bg-zinc-50 transition-colors"
            >
              <Stethoscope className="size-4 text-teal-700 shrink-0" aria-hidden="true" />
              <span>Dental Care</span>
            </button>

            {user ? (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  onClick={() => setUserMenuOpen((p) => !p)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 whitespace-nowrap outline-none hover:bg-zinc-50 transition-colors"
                >
                  <span className="size-6 rounded-full bg-zinc-950 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                  <span className="hidden sm:inline max-w-[140px] truncate">{user.fullName}</span>
                  <ChevronDown
                    className={`size-4 text-zinc-500 transition-[transform,rotate] duration-150 ${
                      userMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <div
                  role="menu"
                  aria-hidden={!userMenuOpen}
                  className={`absolute right-0 top-[calc(100%+8px)] w-64 rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-popover origin-top-right transition-[opacity,transform,scale,translate] z-50 ${
                    userMenuOpen
                      ? 'visible opacity-100 scale-100 translate-y-0 duration-150 ease-out pointer-events-auto'
                      : 'invisible opacity-0 scale-95 -translate-y-1 duration-100 ease-in pointer-events-none'
                  }`}
                >
                  <div className="px-3 py-2 border-b border-zinc-100">
                    <p className="text-sm font-semibold text-zinc-950 truncate">{user.fullName}</p>
                    <p className="text-xs text-zinc-500 truncate">
                      {ROLE_LABELS[user.role] || user.role}
                    </p>
                  </div>

                  <div className="py-1 flex flex-col gap-1">
                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={userMenuOpen ? 0 : -1}
                      onClick={() => go('account')}
                      className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 outline-none text-left"
                    >
                      <User className="size-4 shrink-0" aria-hidden="true" />
                      <span>Hồ sơ &amp; Lịch hẹn của tôi</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={userMenuOpen ? 0 : -1}
                      onClick={() => go('partner-portal')}
                      className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 outline-none text-left"
                    >
                      <Building2 className="size-4 shrink-0" aria-hidden="true" />
                      <span>Cổng Doanh nghiệp</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={userMenuOpen ? 0 : -1}
                      onClick={() => go('collaborator')}
                      className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 outline-none text-left"
                    >
                      <Share2 className="size-4 shrink-0" aria-hidden="true" />
                      <span>Hệ sinh thái CTV</span>
                    </button>

                    {['super_admin', 'platform_admin'].includes(user.role) && (
                      <button
                        type="button"
                        role="menuitem"
                        tabIndex={userMenuOpen ? 0 : -1}
                        onClick={() => go('admin')}
                        className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 outline-none text-left"
                      >
                        <Shield className="size-4 shrink-0" aria-hidden="true" />
                        <span>Quản trị ONE HUB</span>
                      </button>
                    )}
                  </div>

                  <hr className="my-1 border-zinc-100" />
                  <button
                    type="button"
                    role="menuitem"
                    tabIndex={userMenuOpen ? 0 : -1}
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-red-600 hover:bg-red-50 outline-none text-left"
                  >
                    <LogOut className="size-4 shrink-0" aria-hidden="true" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => go('account')}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-3.5 sm:px-4 py-2 text-sm font-medium text-white whitespace-nowrap outline-none hover:bg-zinc-800 transition-colors"
              >
                <User className="hidden sm:block size-4 shrink-0" aria-hidden="true" />
                <span>Đăng nhập / Đăng ký</span>
              </button>
            )}

            <button
              type="button"
              aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((p) => !p)}
              className="lg:hidden inline-flex size-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-900 outline-none hover:bg-zinc-50"
            >
              {mobileOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={`absolute inset-0 bg-black/20 transition-opacity ${
            mobileOpen ? 'opacity-100 duration-300' : 'opacity-0 duration-200'
          }`}
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu ONE HUB"
          className={`absolute inset-y-0 right-0 w-full max-w-xs bg-white border-l border-zinc-200 shadow-modal flex flex-col transition-[transform,translate] ${
            mobileOpen ? 'translate-x-0 duration-300' : 'translate-x-full duration-200'
          }`}
        >
          <div className="flex h-16 items-center justify-between px-5 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <OneHubLogo variant="dark" size={28} />
              <span className="text-base font-extrabold tracking-tight text-zinc-950">ONE HUB</span>
            </div>
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => setMobileOpen(false)}
              className="inline-flex size-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 outline-none"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-1">
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => go('home')}
              className="flex h-11 w-full items-center rounded-xl px-3 text-sm font-medium text-zinc-900 hover:bg-zinc-50 text-left"
            >
              Trang chủ
            </button>
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => go('explore')}
              className="flex h-11 w-full items-center rounded-xl px-3 text-sm text-zinc-700 hover:bg-zinc-50 text-left"
            >
              Khám phá dịch vụ
            </button>
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => go('dental-vertical')}
              className="flex h-11 w-full items-center rounded-xl px-3 text-sm text-zinc-700 hover:bg-zinc-50 text-left"
            >
              Chuyên trang Dental Care (HH Dental)
            </button>
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => go('partner-portal')}
              className="flex h-11 w-full items-center rounded-xl px-3 text-sm text-zinc-700 hover:bg-zinc-50 text-left"
            >
              Cổng Doanh nghiệp (Businesses)
            </button>
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => go('collaborator')}
              className="flex h-11 w-full items-center rounded-xl px-3 text-sm text-zinc-700 hover:bg-zinc-50 text-left"
            >
              Cộng đồng &amp; Cộng tác viên
            </button>
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => go('account')}
              className="flex h-11 w-full items-center rounded-xl px-3 text-sm text-zinc-700 hover:bg-zinc-50 text-left"
            >
              Tài khoản &amp; Phân quyền
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
