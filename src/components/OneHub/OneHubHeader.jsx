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
      <header className="sticky top-0 z-40 w-full bg-[#090D14]/80 backdrop-blur-xl border-b border-white/10">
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
            <OneHubLogo variant="light" size={38} />
            <div className="min-w-0">
              <span className="block text-sm font-extrabold tracking-tight text-white truncate">
                ONE HUB
              </span>
              <span className="hidden sm:block text-xs text-white/55 truncate">
                Một điểm chạm. Mọi trải nghiệm.
              </span>
            </div>
          </a>

          {/* Primary Navigation (1Human Dark Pill Style) */}
          <nav aria-label="Điều hướng ONE HUB" className="hidden lg:flex items-center gap-1 glass-pill rounded-full p-1">
            {[
              { id: 'home', label: 'Trang chủ', onClick: () => go('home') },
              { id: 'explore', label: 'Khám phá dịch vụ', onClick: () => go('explore') },
              { id: 'partner-portal', label: 'Doanh nghiệp', onClick: () => go('partner-portal') },
              { id: 'collaborator', label: 'Cộng đồng & CTV', onClick: () => go('collaborator') },
              { id: 'about', label: 'Về chúng tôi', onClick: () => scrollOrGoHome('#ve-onehub') },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`h-8 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap outline-none transition-all ${
                  currentRoute === item.id
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => go('dental-vertical')}
              className="hidden xl:inline-flex min-h-9 items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/15 px-3.5 py-1.5 text-xs font-semibold text-teal-300 whitespace-nowrap outline-none hover:bg-teal-500/25 transition-colors"
            >
              <Stethoscope className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Dental Care</span>
            </button>

            {user ? (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  onClick={() => setUserMenuOpen((p) => !p)}
                  className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap outline-none hover:bg-white/15 transition-colors"
                >
                  <span className="size-6 rounded-full bg-[#FF5722] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                  <span className="hidden sm:inline max-w-[130px] truncate">{user.fullName}</span>
                  <ChevronDown
                    className={`size-3.5 text-white/60 transition-[transform,rotate] duration-150 ${
                      userMenuOpen ? 'rotate-180 text-white' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <div
                  role="menu"
                  aria-hidden={!userMenuOpen}
                  className={`absolute right-0 top-[calc(100%+8px)] w-64 rounded-2xl border border-white/15 bg-[#0F172A]/95 backdrop-blur-xl p-1.5 shadow-popover origin-top-right transition-[opacity,transform,scale,translate] z-50 ${
                    userMenuOpen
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
                      <Building2 className="size-4 shrink-0" aria-hidden="true" />
                      <span>Cổng Doanh nghiệp</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={userMenuOpen ? 0 : -1}
                      onClick={() => go('collaborator')}
                      className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-slate-200 hover:bg-white/10 hover:text-white outline-none text-left"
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
                        className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-slate-200 hover:bg-white/10 hover:text-white outline-none text-left"
                      >
                        <Shield className="size-4 shrink-0" aria-hidden="true" />
                        <span>Quản trị ONE HUB</span>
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
              <button
                type="button"
                onClick={() => go('account')}
                className="inline-flex min-h-9 items-center justify-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-slate-950 whitespace-nowrap outline-none hover:bg-slate-200 transition-colors shadow-lg"
              >
                <User className="hidden sm:block size-3.5 shrink-0" aria-hidden="true" />
                <span>Đăng nhập / Đăng ký</span>
              </button>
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
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity ${
            mobileOpen ? 'opacity-100 duration-300' : 'opacity-0 duration-200'
          }`}
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu ONE HUB"
          className={`absolute inset-y-0 right-0 w-full max-w-xs bg-[#0B111E] border-l border-white/10 shadow-modal flex flex-col transition-[transform,translate] ${
            mobileOpen ? 'translate-x-0 duration-300' : 'translate-x-full duration-200'
          }`}
        >
          <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <OneHubLogo variant="light" size={28} />
              <span className="text-base font-extrabold tracking-tight text-white">ONE HUB</span>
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
            {[
              { label: 'Trang chủ', onClick: () => go('home') },
              { label: 'Khám phá dịch vụ', onClick: () => go('explore') },
              { label: 'Chuyên trang Dental Care (/nha-khoa)', onClick: () => go('dental-vertical') },
              { label: 'Cổng Doanh nghiệp', onClick: () => go('partner-portal') },
              { label: 'Cộng đồng & Cộng tác viên', onClick: () => go('collaborator') },
              { label: 'Tài khoản & Phân quyền', onClick: () => go('account') },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={item.onClick}
                className="flex h-11 w-full items-center rounded-xl px-3.5 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white text-left"
              >
                {item.label}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
