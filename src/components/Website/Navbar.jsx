import React, { useState, useEffect, useRef } from 'react';
import {
  Phone,
  Calendar,
  Menu,
  X,
  MapPin,
  Clock,
  ChevronDown,
  Stethoscope,
  ShieldCheck
} from 'lucide-react';

const SERVICE_QUICK_LINKS = [
  { label: 'Trồng răng Implant kỹ thuật số', service: 'Trồng Răng Implant Kỹ Thuật Số' },
  { label: 'Bọc răng sứ thẩm mỹ cao cấp', service: 'Bọc Răng Sứ Thẩm Mỹ Cao Cấp' },
  { label: 'Niềng răng Invisalign & Mắc cài', service: 'Niềng Răng Invisalign & Mắc Cài' },
  { label: 'Dán sứ Veneer siêu mỏng', service: 'Dán Sứ Veneer Siêu Mỏng' },
  { label: 'Tẩy trắng răng Laser Whitening', service: 'Tẩy Trắng Răng Laser Whitening' },
  { label: 'Trám răng & Chữa tủy vi phẫu', service: 'Chữa Tủy Răng Công Nghệ Vi Phẫu' },
  { label: 'Cạo vôi răng sóng siêu âm', service: 'Cạo Vôi Răng Siêu Âm Piezotome' },
];

export default function Navbar({ currentRoute, onNavigate, onBookService }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleNav = (route, hash) => {
    setMobileMenuOpen(false);
    setServicesOpen(false);
    onNavigate(route);
    if (hash) {
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setServicesOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-surface border-b border-border">
        {/* Thanh thông tin phòng khám (Desktop) */}
        <div className="hidden lg:block bg-[#072b28] text-teal-50 text-xs">
          <div className="max-w-[1720px] mx-auto px-6 lg:px-10 2xl:px-16 h-9 flex items-center justify-between gap-4">
            <div className="flex items-center gap-6 min-w-0">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <MapPin className="size-3.5 text-teal-300 shrink-0" aria-hidden="true" />
                <span>251 Vĩnh Viễn, P.4, Quận 10, TP.HCM</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap">
                <Clock className="size-3.5 text-teal-300 shrink-0" aria-hidden="true" />
                <span>T2 – T7: 08:30 – 19:30 · CN: 08:30 – 17:00</span>
              </span>
            </div>

            <div className="flex items-center gap-4 shrink-0 whitespace-nowrap">
              <span className="inline-flex items-center gap-1.5 text-teal-100">
                <ShieldCheck className="size-3.5 text-teal-300 shrink-0" aria-hidden="true" />
                <span>GPHĐ Sở Y Tế: <span className="font-mono">09252/HCM-GPHĐ</span></span>
              </span>
              <span className="text-teal-500" aria-hidden="true">·</span>
              <a
                href="https://hh-dental-crm.drminhdat-work.workers.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-amber-300 hover:text-white font-medium outline-none transition-colors whitespace-nowrap"
              >
                <Stethoscope className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Cổng Lễ Tân CRM</span>
              </a>
            </div>
          </div>
        </div>

        {/* Thanh điều hướng chính */}
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 h-16 lg:h-[72px] flex items-center justify-between gap-2.5 sm:gap-4">
          {/* Thương hiệu */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('website');
            }}
            className="flex items-center gap-2.5 sm:gap-3 text-left outline-none min-w-0"
          >
            <img
              src="/hhdental/logo.webp"
              alt="Nha khoa HH Dental"
              className="h-9 sm:h-10 w-auto object-contain shrink-0 brightness-0 invert"
              onError={(e) => {
                e.target.src = '/logo.png';
              }}
            />
            <div className="min-w-0">
              <span className="block text-sm font-bold text-foreground truncate">
                Nha Khoa HH Dental
              </span>
              <span className="hidden sm:block text-xs text-muted truncate">
                Chuyên khoa RHM · Quận 10
              </span>
            </div>
          </a>

          {/* Menu Desktop */}
          <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleNav('website')}
              className={`min-h-10 px-3 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 outline-none transition-colors ${
                currentRoute === 'website'
                  ? 'bg-secondary text-foreground'
                  : 'text-foreground/75 hover:bg-item-hover hover:text-foreground'
              }`}
            >
              Trang chủ
            </button>

            {/* Dropdown Dịch vụ & Bảng giá */}
            <div ref={dropdownRef} className="relative shrink-0">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={servicesOpen}
                onClick={() => setServicesOpen((prev) => !prev)}
                className="min-h-10 px-3 rounded-xl text-sm font-medium text-foreground/75 hover:bg-item-hover hover:text-foreground inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 outline-none transition-colors"
              >
                <span>Dịch vụ &amp; Bảng giá</span>
                <ChevronDown
                  className={`size-4 text-muted transition-[transform,rotate] duration-150 ${
                    servicesOpen ? 'rotate-180 text-foreground' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <div
                role="menu"
                aria-hidden={!servicesOpen}
                className={`absolute left-0 top-[calc(100%+10px)] w-72 rounded-2xl border border-border bg-surface-overlay p-1 shadow-popover origin-top-left transition-[opacity,transform,scale,translate] z-50 ${
                  servicesOpen
                    ? 'visible opacity-100 scale-100 translate-y-0 duration-150 ease-out pointer-events-auto'
                    : 'invisible opacity-0 scale-95 -translate-y-1 duration-100 ease-in pointer-events-none'
                }`}
              >
                <div className="flex flex-col gap-1">
                  {SERVICE_QUICK_LINKS.map((item) => (
                    <button
                      key={item.service}
                      type="button"
                      role="menuitem"
                      tabIndex={servicesOpen ? 0 : -1}
                      onClick={() => {
                        setServicesOpen(false);
                        const el = document.querySelector('#dich-vu');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="flex h-10 w-full items-center justify-between rounded-xl px-3 text-sm text-foreground/85 outline-none hover:bg-item-hover hover:text-foreground transition-colors text-left whitespace-nowrap"
                    >
                      <span className="truncate">{item.label}</span>
                    </button>
                  ))}
                </div>
                <hr className="my-1 border-border" />
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={servicesOpen ? 0 : -1}
                  onClick={() => {
                    setServicesOpen(false);
                    if (onBookService) onBookService('Khám tổng quát & Chụp X-Quang 0đ');
                    else handleNav('booking');
                  }}
                  className="flex h-10 w-full items-center justify-between rounded-xl px-3 text-sm font-medium text-primary outline-none hover:bg-item-hover transition-colors text-left whitespace-nowrap"
                >
                  <span>Đặt lịch khám &amp; chụp CT 3D 0đ</span>
                </button>
              </div>
            </div>

            <a
              href="#cong-nghe"
              onClick={(e) => {
                e.preventDefault();
                handleNav('website', '#cong-nghe');
              }}
              className="inline-flex items-center min-h-10 px-3 rounded-xl text-sm font-medium text-foreground/75 hover:bg-item-hover hover:text-foreground whitespace-nowrap shrink-0 outline-none transition-colors"
            >
              Công nghệ
            </a>

            <a
              href="#cau-chuyen"
              onClick={(e) => {
                e.preventDefault();
                handleNav('website', '#cau-chuyen');
              }}
              className="inline-flex items-center min-h-10 px-3 rounded-xl text-sm font-medium text-foreground/75 hover:bg-item-hover hover:text-foreground whitespace-nowrap shrink-0 outline-none transition-colors"
            >
              Quy trình
            </a>

            <a
              href="#lien-he"
              onClick={(e) => {
                e.preventDefault();
                handleNav('website', '#lien-he');
              }}
              className="inline-flex items-center min-h-10 px-3 rounded-xl text-sm font-medium text-foreground/75 hover:bg-item-hover hover:text-foreground whitespace-nowrap shrink-0 outline-none transition-colors"
            >
              Liên hệ
            </a>
          </nav>

          {/* Cụm nút bên phải đồng bộ chiều cao 40px (min-h-10) & chữ 14px (text-sm) */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="tel:0933989918"
              className="hidden md:inline-flex lg:hidden xl:inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground whitespace-nowrap shrink-0 outline-none hover:bg-button-hover transition-colors tabular-nums"
            >
              <Phone className="size-4 text-primary shrink-0" aria-hidden="true" />
              <span>093 398 9918</span>
            </a>

            <button
              type="button"
              onClick={() => handleNav('booking')}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-primary px-3 sm:px-4 py-2 text-sm font-medium text-primary-foreground whitespace-nowrap shrink-0 outline-none hover:bg-primary-hover transition-colors"
            >
              <Calendar className="hidden sm:block size-4 shrink-0" aria-hidden="true" />
              <span>Đặt lịch khám</span>
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu điều hướng'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex size-10 items-center justify-center rounded-xl border border-border-strong bg-surface text-sm text-foreground shrink-0 outline-none hover:bg-button-hover transition-colors"
            >
              {mobileMenuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Panel trượt điều hướng Mobile (500ms vào / 350ms ra theo chuẩn sheet) */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileMenuOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        {/* Lớp phủ mờ tách biệt với panel */}
        <div
          onClick={() => setMobileMenuOpen(false)}
          className={`absolute inset-0 bg-black/20 transition-opacity ${
            mobileMenuOpen
              ? 'opacity-100 duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]'
              : 'opacity-0 duration-350 ease-[cubic-bezier(0.32,0.72,0,1)]'
          }`}
        />

        {/* Panel trượt phải */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng"
          className={`absolute inset-y-0 right-0 w-full max-w-xs bg-surface border-l border-border shadow-modal flex flex-col transition-[transform,translate] motion-reduce:transition-none ${
            mobileMenuOpen
              ? 'translate-x-0 duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]'
              : 'translate-x-full duration-350 ease-[cubic-bezier(0.32,0.72,0,1)]'
          }`}
        >
          {/* Khớp chiều cao h-16 (64px) chính xác 100% với header mobile/tablet */}
          <div className="flex h-16 items-center justify-between gap-3 px-5 border-b border-border shrink-0">
            <span className="text-base font-semibold text-foreground">Danh mục</span>
            <button
              type="button"
              aria-label="Đóng menu"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex size-9 items-center justify-center rounded-lg text-muted outline-none hover:bg-item-hover hover:text-foreground transition-colors"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">
            <button
              type="button"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => handleNav('website')}
              className={`flex h-11 w-full items-center rounded-xl px-3 text-sm outline-none text-left transition-colors ${
                currentRoute === 'website'
                  ? 'bg-secondary font-medium text-foreground'
                  : 'text-foreground/80 hover:bg-item-hover hover:text-foreground'
              }`}
            >
              Trang chủ
            </button>
            <button
              type="button"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => handleNav('website', '#dich-vu')}
              className="flex h-11 w-full items-center rounded-xl px-3 text-sm text-foreground/80 hover:bg-item-hover hover:text-foreground outline-none text-left transition-colors"
            >
              Dịch vụ &amp; Bảng giá niêm yết
            </button>
            <button
              type="button"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => handleNav('website', '#cong-nghe')}
              className="flex h-11 w-full items-center rounded-xl px-3 text-sm text-foreground/80 hover:bg-item-hover hover:text-foreground outline-none text-left transition-colors"
            >
              Trang thiết bị &amp; Công nghệ 3D
            </button>
            <button
              type="button"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => handleNav('website', '#cau-chuyen')}
              className="flex h-11 w-full items-center rounded-xl px-3 text-sm text-foreground/80 hover:bg-item-hover hover:text-foreground outline-none text-left transition-colors"
            >
              Quy trình &amp; Cảm nhận khách hàng
            </button>
            <button
              type="button"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => handleNav('website', '#lien-he')}
              className="flex h-11 w-full items-center rounded-xl px-3 text-sm text-foreground/80 hover:bg-item-hover hover:text-foreground outline-none text-left transition-colors"
            >
              Địa chỉ &amp; Giờ làm việc
            </button>

            <div className="pt-4 mt-3 border-t border-border px-3 space-y-2 text-xs text-muted">
              <p className="flex items-start gap-2">
                <MapPin className="size-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <span>251 Vĩnh Viễn, P.4, Quận 10, TP.HCM</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Clock className="size-4 text-primary shrink-0" aria-hidden="true" />
                <span>T2 – T7: 08:30 – 19:30 · CN: 08:30 – 17:00</span>
              </p>
            </div>
          </div>

          <div className="p-4 border-t border-border flex flex-col gap-2.5 shrink-0">
            <button
              type="button"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => handleNav('booking')}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground whitespace-nowrap outline-none hover:bg-primary-hover transition-colors"
            >
              <Calendar className="size-4 shrink-0" aria-hidden="true" />
              <span>Đặt lịch khám 0đ</span>
            </button>
            <a
              href="tel:0933989918"
              tabIndex={mobileMenuOpen ? 0 : -1}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-foreground whitespace-nowrap outline-none hover:bg-button-hover transition-colors tabular-nums"
            >
              <Phone className="size-4 text-primary shrink-0" aria-hidden="true" />
              <span>Gọi Hotline: 093 398 9918</span>
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}
