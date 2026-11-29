import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Award,
  Star,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  Building2,
  Users,
} from 'lucide-react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import { getBusinesses } from '../../services/onehubService.js';
import { buildVerticalShowcase } from '../../data/verticalShowcaseData.js';
import { CategoryIcon } from './shared/CategoryGrid.jsx';
import BookingWidget from './shared/BookingWidget.jsx';

export default function CategoryVerticalPage({
  categorySlug,
  initialServiceId = '',
  onNavigate,
}) {
  const { categories, user, activeRefCode, refreshEcosystem, version } = useOneHub();
  const category =
    categories.find((c) => c.slug === categorySlug) ||
    categories.find((c) => c.slug !== 'dental-care') ||
    categories[0];

  const businesses = getBusinesses({ categorySlug: category?.slug || categorySlug });
  const showcase = buildVerticalShowcase(category, businesses);

  const [heroIndex, setHeroIndex] = useState(0);
  const [activeFilter, setActiveFilter] = useState('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBizId, setSelectedBizId] = useState(businesses[0]?.id || '');
  const [selectedServiceId, setSelectedServiceId] = useState(initialServiceId || '');

  useEffect(() => {
    setHeroIndex(0);
    setActiveFilter('all');
    const nextList = getBusinesses({ categorySlug: category?.slug || categorySlug });
    if (nextList.length > 0) {
      setSelectedBizId(nextList[0].id);
      setSelectedServiceId(nextList[0].services?.[0]?.id || '');
    }
  }, [category?.slug, categorySlug, version]);

  const activeBusiness =
    businesses.find((b) => b.id === selectedBizId) || businesses[0] || null;

  // Merge rich showcase services into the booking widget options so every card can be booked directly!
  const bookingBusiness = activeBusiness
    ? {
        ...activeBusiness,
        services:
          activeBusiness.services?.length >= 4
            ? activeBusiness.services
            : [
                ...(activeBusiness.services || []),
                ...showcase.services
                  .filter(
                    (sc) =>
                      !(activeBusiness.services || []).some(
                        (bs) => bs.name.toLowerCase() === sc.title.toLowerCase()
                      )
                  )
                  .map((sc) => ({
                    id: sc.id,
                    name: sc.title,
                    defaultPrice: Number(String(sc.price).replace(/[^\d]/g, '')) || 0,
                    durationMinutes: 60,
                  })),
              ],
      }
    : null;

  const activeSlide = showcase.heroSlides[heroIndex] || showcase.heroSlides[0];

  const filteredServices =
    activeFilter === 'all'
      ? showcase.services
      : showcase.services.filter((s) => s.category === activeFilter);

  const scrollToSection = (hash) => {
    setMobileMenuOpen(false);
    const el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookService = (serviceTitle, bizId) => {
    if (bizId) setSelectedBizId(bizId);
    if (serviceTitle && bookingBusiness?.services?.length) {
      const matched = bookingBusiness.services.find(
        (s) => s.name.toLowerCase() === serviceTitle.toLowerCase()
      );
      if (matched) setSelectedServiceId(matched.id);
    }
    scrollToSection('#dat-lich-chuyen-trang');
  };

  return (
    <div className="min-h-screen bg-[#090D14] text-white pb-16 md:pb-0" data-version={version}>
      {/* 0. THANH CHUYỂN NHANH HỆ SINH THÁI ONE HUB */}
      <div className="bg-[#06090F] text-white text-xs border-b border-white/10">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 py-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 font-medium text-white hover:text-zinc-300 whitespace-nowrap outline-none shrink-0"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Quay về ONE HUB</span>
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-clean">
            {categories.map((cat) => {
              const isCurrent = cat.slug === category?.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate('category-vertical', { category: cat.slug })}
                  className={`inline-flex h-7 shrink-0 items-center rounded-full px-3 text-xs font-medium whitespace-nowrap outline-none transition-colors ${
                    isCurrent ? 'bg-white text-slate-950 font-bold'
                      : 'bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 1. HEADER CHUYÊN NGÀNH (ĐỒNG BỘ CẤU TRÚC NHƯ TRANG NHA KHOA) */}
      <header className="sticky top-0 z-40 w-full bg-[#0F172A]/75 backdrop-blur-xl border-b border-white/10">
        {/* Thanh thông tin cơ sở (Desktop) */}
        <div className={`hidden lg:block ${showcase.heroBg} text-white/90 text-xs`}>
          <div className="max-w-[1720px] mx-auto px-6 lg:px-10 2xl:px-16 h-9 flex items-center justify-between gap-4">
            <div className="flex items-center gap-6 min-w-0">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <MapPin className={`size-3.5 ${showcase.accentText} shrink-0`} aria-hidden="true" />
                <span>{showcase.shortAddress}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap">
                <Clock className={`size-3.5 ${showcase.accentText} shrink-0`} aria-hidden="true" />
                <span>{showcase.hours}</span>
              </span>
            </div>

            <div className="flex items-center gap-4 shrink-0 whitespace-nowrap">
              <span className="inline-flex items-center gap-1.5 text-white/80">
                <ShieldCheck className={`size-3.5 ${showcase.accentText} shrink-0`} aria-hidden="true" />
                <span>{showcase.credential}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Thanh điều hướng chính */}
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 h-16 lg:h-[72px] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 sm:gap-3 text-left outline-none min-w-0"
          >
            <div className="size-9 sm:size-10 rounded-xl bg-white text-slate-950 font-semibold flex items-center justify-center shrink-0">
              <CategoryIcon iconName={category?.iconName} className="size-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-sm font-bold text-white truncate">
                {showcase.brandName}
              </span>
              <span className="hidden sm:block text-xs text-slate-400 truncate">
                {showcase.brandSubtitle}
              </span>
            </div>
          </button>

          <nav aria-label="Điều hướng chuyên ngành" className="hidden lg:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollToSection('#dich-vu')}
              className="min-h-10 px-3 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white whitespace-nowrap outline-none transition-colors"
            >
              Dịch vụ &amp; Bảng giá
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('#co-so')}
              className="min-h-10 px-3 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white whitespace-nowrap outline-none transition-colors"
            >
              Cơ sở &amp; Tiêu chuẩn
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('#quy-trinh')}
              className="min-h-10 px-3 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white whitespace-nowrap outline-none transition-colors"
            >
              Quy trình &amp; Khách hàng
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('#lien-he')}
              className="min-h-10 px-3 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white whitespace-nowrap outline-none transition-colors"
            >
              Liên hệ
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={showcase.phoneHref}
              className="hidden md:inline-flex lg:hidden xl:inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl px-4 py-2 text-sm font-medium text-slate-100 whitespace-nowrap outline-none hover:bg-black/40 transition-colors tabular-nums"
            >
              <Phone className="size-4 text-slate-300 shrink-0" aria-hidden="true" />
              <span>{showcase.phone}</span>
            </a>

            <button
              type="button"
              onClick={() => scrollToSection('#dat-lich-chuyen-trang')}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-white text-slate-950 px-3.5 sm:px-4 py-2 text-sm font-medium  whitespace-nowrap outline-none hover:bg-slate-200 transition-colors"
            >
              <Calendar className="hidden sm:block size-4 shrink-0" aria-hidden="true" />
              <span>Đặt lịch ngay</span>
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="lg:hidden inline-flex size-10 items-center justify-center rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl text-slate-100 outline-none hover:bg-black/40"
            >
              {mobileMenuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileMenuOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        <div
          onClick={() => setMobileMenuOpen(false)}
          className={`absolute inset-0 bg-black/25 transition-opacity ${
            mobileMenuOpen ? 'opacity-100 duration-300' : 'opacity-0 duration-200'
          }`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          className={`absolute inset-y-0 right-0 w-full max-w-xs bg-[#0F172A]/75 backdrop-blur-xl border-l border-white/15 shadow-modal flex flex-col transition-[transform,translate] ${
            mobileMenuOpen ? 'translate-x-0 duration-300' : 'translate-x-full duration-200'
          }`}
        >
          <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
            <span className="text-base font-bold text-white truncate">{showcase.brandName}</span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex size-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 p-3 flex flex-col gap-1">
            <button type="button" onClick={() => scrollToSection('#dich-vu')} className="h-11 px-3 rounded-xl text-left text-sm font-medium text-slate-100 hover:bg-black/40">
              Dịch vụ &amp; Bảng giá niêm yết
            </button>
            <button type="button" onClick={() => scrollToSection('#co-so')} className="h-11 px-3 rounded-xl text-left text-sm font-medium text-slate-100 hover:bg-black/40">
              Cơ sở &amp; Tiêu chuẩn
            </button>
            <button type="button" onClick={() => scrollToSection('#quy-trinh')} className="h-11 px-3 rounded-xl text-left text-sm font-medium text-slate-100 hover:bg-black/40">
              Quy trình &amp; Cảm nhận khách hàng
            </button>
            <button type="button" onClick={() => scrollToSection('#dat-lich-chuyen-trang')} className="h-11 px-3 rounded-xl text-left text-sm font-medium text-slate-100 hover:bg-black/40">
              Đặt lịch trực tuyến
            </button>
            <button type="button" onClick={() => onNavigate('home')} className="h-11 px-3 rounded-xl text-left text-sm text-slate-300 hover:bg-black/40">
              ← Quay về Trang chủ ONE HUB
            </button>
          </div>
        </aside>
      </div>

      <main>
        {/* 2. HERO CHUYÊN NGÀNH 3 SLIDE (NHƯ HERO.JSX CỦA NHA KHOA) */}
        <section className={`${showcase.heroBg} text-white py-10 sm:py-14 lg:py-20 border-b ${showcase.heroBorder}`}>
          <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 flex flex-col items-start">
                {showcase.heroSlides.length > 1 && (
                  <div
                    role="tablist"
                    aria-label="Hạng mục tiêu biểu"
                    className="inline-flex max-w-full overflow-x-auto scrollbar-clean gap-1 rounded-xl bg-white/10 p-1 mb-6"
                  >
                    {showcase.heroSlides.map((item, idx) => {
                      const isSelected = idx === heroIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => setHeroIndex(idx)}
                          className={`h-8 shrink-0 rounded-lg px-3 text-xs sm:text-sm font-medium whitespace-nowrap outline-none transition-colors ${
                            isSelected ? 'bg-white text-slate-950 font-bold'
                              : 'text-white/80 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {item.tabLabel}
                        </button>
                      );
                    })}
                  </div>
                )}

                <p className={`text-xs sm:text-sm font-medium ${showcase.accentText} mb-2`}>
                  {activeSlide.eyebrow}
                </p>

                <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.18] text-balance">
                  {activeSlide.title}
                </h1>

                <p className="mt-4 text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl text-pretty">
                  {activeSlide.desc}
                </p>

                <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-200 tabular-nums">
                  <span>{activeSlide.priceNote}</span>
                </div>

                <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleBookService(activeSlide.serviceName)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white hover:bg-slate-200 px-6 py-2.5 text-sm font-bold text-slate-950 whitespace-nowrap outline-none transition-colors shadow-xl"
                  >
                    <Calendar className="size-4 shrink-0" aria-hidden="true" />
                    <span>{activeSlide.ctaText}</span>
                  </button>

                  <a
                    href={showcase.phoneHref}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 hover:bg-white/15 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap outline-none transition-colors tabular-nums"
                  >
                    <Phone className={`size-4 ${showcase.accentText} shrink-0`} aria-hidden="true" />
                    <span>Tư vấn: {showcase.phone}</span>
                  </a>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 xl:grid-cols-3 gap-2.5 w-full text-xs sm:text-sm text-white/85">
                  {showcase.trustBadges.map((badge, i) => (
                    <div key={badge} className="inline-flex items-center gap-2 whitespace-nowrap">
                      {i === 0 ? (
                        <Award className="size-4 text-amber-300 shrink-0" aria-hidden="true" />
                      ) : i === 1 ? (
                        <ShieldCheck className={`size-4 ${showcase.accentText} shrink-0`} aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className={`size-4 ${showcase.accentText} shrink-0`} aria-hidden="true" />
                      )}
                      <span className="truncate">{badge}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className={`rounded-2xl overflow-hidden border border-white/15 ${showcase.heroCardBg}`}>
                  <div className="aspect-[16/11] w-full bg-black/30 overflow-hidden">
                    <img
                      src={activeSlide.img}
                      alt={activeSlide.serviceName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = '/hhdental/hero-implant.webp';
                      }}
                    />
                  </div>
                  <div className={`px-4 py-3.5 ${showcase.heroCardBg} border-t border-white/10 flex items-center justify-between gap-3 text-xs`}>
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{showcase.brandName}</p>
                      <p className="text-white/70 truncate mt-0.5">{showcase.shortAddress}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs font-medium text-emerald-200 whitespace-nowrap">
                      Đang nhận lịch
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. BẢNG GIÁ & DANH MỤC DỊCH VỤ (NHƯ SERVICES.JSX) */}
        <section id="dich-vu" className="py-14 sm:py-20 bg-[#090D14]">
          <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Bảng giá niêm yết công khai · {category?.name}
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
                Dịch vụ &amp; Chi phí tham khảo
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed text-pretty">
                Chọn gói dịch vụ phù hợp và bấm đặt lịch để hệ thống tự động điền sẵn ngay trong chuyên trang, cam kết minh bạch không phụ phí ẩn.
              </p>
            </div>

            {showcase.serviceCategories.length > 1 && (
              <div className="mt-6 flex items-center gap-2 overflow-x-auto scrollbar-clean py-1">
                {showcase.serviceCategories.map((cat) => {
                  const isActive = activeFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveFilter(cat.id)}
                      className={`inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap outline-none transition-colors ${
                        isActive
                          ? 'bg-white text-slate-950 font-semibold'
                          : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredServices.map((srv) => (
                <article
                  key={srv.id}
                  className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] w-full bg-white/10 overflow-hidden">
                      <img
                        src={srv.image}
                        alt={srv.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = '/hhdental/hero-implant.webp';
                        }}
                      />
                    </div>
                    <div className="p-5 pb-3">
                      <h3 className="text-base font-semibold text-white line-clamp-1">
                        {srv.title}
                      </h3>
                      <p className="mt-1 text-base font-bold text-slate-100 tabular-nums">
                        {srv.price}
                      </p>
                      <p className="mt-2 text-sm text-slate-400 truncate">{srv.meta}</p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2">
                    <button
                      type="button"
                      onClick={() => handleBookService(srv.title)}
                      className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl px-4 py-2 text-sm font-medium text-slate-100 whitespace-nowrap outline-none hover:bg-black/40 transition-colors"
                    >
                      <Calendar className="size-4 text-slate-300 shrink-0" aria-hidden="true" />
                      <span>Đặt lịch dịch vụ này</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Khối kêu gọi tư vấn cuối mục Dịch vụ */}
            <div className="mt-10 rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="max-w-2xl">
                <h3 className="text-lg sm:text-xl font-bold text-white text-balance">
                  Cần tư vấn gói {category?.name} phù hợp nhất với nhu cầu của bạn?
                </h3>
                <p className="mt-1.5 text-sm text-slate-300 leading-relaxed text-pretty">
                  Đặt lịch hẹn trước để đội ngũ chuyên môn tại {showcase.brandName} chuẩn bị chu đáo và tiếp đón bạn không phải chờ đợi.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollToSection('#dat-lich-chuyen-trang')}
                  className="inline-flex min-h-11 sm:min-h-10 items-center justify-center gap-2 rounded-xl bg-white text-slate-950 px-5 py-2.5 text-sm font-medium  whitespace-nowrap outline-none hover:bg-slate-200 transition-colors"
                >
                  <Calendar className="size-4 shrink-0" aria-hidden="true" />
                  <span>Đặt lịch tư vấn ngay</span>
                </button>
                <a
                  href={showcase.phoneHref}
                  className="inline-flex min-h-11 sm:min-h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl px-4 py-2.5 text-sm font-medium text-slate-100 whitespace-nowrap outline-none hover:bg-black/40 transition-colors tabular-nums"
                >
                  <Phone className="size-4 text-slate-300 shrink-0" aria-hidden="true" />
                  <span>{showcase.phone}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 4. CƠ SỞ VẬT CHẤT, THIẾT BỊ & 4 CON SỐ TIÊU CHUẨN (NHƯ TECHNOLOGY.JSX) */}
        <section id="co-so" className="py-14 sm:py-20 bg-[#0F172A]/75 backdrop-blur-xl border-t border-white/10">
          <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Cơ sở vật chất &amp; Tiêu chuẩn vận hành
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
                {showcase.facilitiesTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed text-pretty">
                {showcase.facilitiesDesc}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-5">
              {showcase.facilities.map((fac) => (
                <article
                  key={fac.id}
                  className="rounded-2xl border border-white/10 bg-transparent overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] w-full bg-white/10 overflow-hidden">
                    <img
                      src={fac.image}
                      alt={fac.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = '/hhdental/hero-implant.webp';
                      }}
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs font-medium text-slate-400 truncate">{fac.subtitle}</p>
                    <h3 className="mt-1 text-base font-semibold text-white truncate">
                      {fac.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed line-clamp-2 text-pretty">
                      {fac.desc}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-8 rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-white/10 overflow-hidden">
              {showcase.metrics.map((m, idx) => (
                <div key={idx} className="p-5 flex flex-col justify-between">
                  <span className="block text-xl sm:text-2xl font-bold text-white leading-8 tabular-nums">
                    {m.value}
                  </span>
                  <span className="mt-1.5 block text-sm text-slate-400 leading-5 line-clamp-2 text-pretty">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. QUY TRÌNH 6 BƯỚC & PHẢN HỒI KHÁCH HÀNG (NHƯ PROCESSANDSTORIES.JSX) */}
        <section id="quy-trinh" className="py-14 sm:py-20 bg-[#090D14]">
          <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 space-y-16">
            <div>
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Minh bạch &amp; Chuyên nghiệp
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
                  Quy trình 6 bước trải nghiệm tại {showcase.brandName}
                </h2>
              </div>

              <div className="mt-8 rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0">
                {showcase.steps.map((st, index) => (
                  <div
                    key={st.num}
                    className={`p-5 flex flex-col gap-1.5 ${
                      index % 2 === 1 ? 'md:border-l md:border-white/10 lg:border-l-0' : ''
                    } ${index % 3 !== 0 ? 'lg:border-l lg:border-white/10' : ''} ${
                      index >= 2 ? 'md:border-t md:border-white/10 lg:border-t-0' : ''
                    } ${index >= 3 ? 'lg:border-t lg:border-white/10' : ''}`}
                  >
                    <span className="font-mono text-xs font-bold text-slate-400 tabular-nums">
                      Bước {st.num}
                    </span>
                    <h3 className="text-base font-semibold text-white truncate">{st.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed line-clamp-2 text-pretty">
                      {st.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {showcase.testimonials.length > 0 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Phản hồi thực tế
                    </p>
                    <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
                      Khách hàng nói gì sau khi trải nghiệm
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToSection('#dat-lich-chuyen-trang')}
                    className="inline-flex min-h-10 w-fit items-center justify-center gap-2 rounded-xl bg-white text-slate-950 px-5 py-2 text-sm font-medium  whitespace-nowrap outline-none hover:bg-slate-200 transition-colors shrink-0"
                  >
                    <Calendar className="size-4 shrink-0" aria-hidden="true" />
                    <span>Đặt lịch ngay</span>
                  </button>
                </div>

                <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-5">
                  {showcase.testimonials.map((t) => (
                    <article
                      key={t.name}
                      className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-0.5 text-amber-500" aria-label="Đánh giá 5 sao">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                            ))}
                          </div>
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-300 whitespace-nowrap">
                            {t.treatment}
                          </span>
                        </div>

                        <p className="text-sm text-slate-300 leading-relaxed line-clamp-2 text-pretty">
                          “{t.content}”
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-white/10 flex items-center gap-3">
                        <div
                          aria-hidden="true"
                          className={`size-8 rounded-full font-semibold text-xs flex items-center justify-center shrink-0 ${t.avatarClass}`}
                        >
                          {t.initials}
                        </div>
                        <p className="text-sm font-semibold text-white truncate">{t.name}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 6. ĐẶT LỊCH TRỰC TIẾP NGAY TRONG CHUYÊN TRANG */}
        <section id="dat-lich-chuyen-trang" className="py-14 sm:py-20 bg-[#0F172A]/75 backdrop-blur-xl border-t border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    <span>Đặt lịch trực tiếp · {category?.name}</span>
                  </span>
                  <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
                    Giữ lịch hẹn tại {activeBusiness?.name || showcase.brandName}
                  </h2>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed text-pretty">
                    Hoàn tất đặt lịch trong chưa đầy 30 giây, tự động cấp mã QR check-in và áp dụng ưu đãi từ mã giới thiệu CTV (nếu có).
                  </p>
                </div>

                {businesses.length > 1 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Chọn cơ sở cung cấp ({businesses.length} đối tác)
                    </p>
                    <div className="flex flex-col gap-2">
                      {businesses.map((biz) => {
                        const active = biz.id === activeBusiness?.id;
                        return (
                          <button
                            key={biz.id}
                            type="button"
                            onClick={() => {
                              setSelectedBizId(biz.id);
                              setSelectedServiceId(biz.services?.[0]?.id || '');
                            }}
                            className={`rounded-xl border p-3.5 text-left transition-colors outline-none ${
                              active
                                ? 'border-[#FF5722] bg-white text-slate-950 font-semibold'
                                : 'border-white/15 bg-[#0F172A]/75 backdrop-blur-xl text-slate-100 hover:bg-black/40'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold truncate">{biz.name}</span>
                              <span className="inline-flex items-center gap-1 text-xs tabular-nums shrink-0">
                                <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                                <span>{biz.ratingAvg}</span>
                              </span>
                            </div>
                            <p className={`mt-1 text-xs truncate ${active ? 'text-zinc-300' : 'text-slate-400'}`}>
                              {biz.address}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="rounded-2xl border border-white/10 bg-black/40 p-5 space-y-2.5 text-sm">
                  <div className="flex items-center gap-2 font-semibold text-white">
                    <ShieldCheck className="size-4 text-slate-100 shrink-0" aria-hidden="true" />
                    <span>{activeBusiness?.name || showcase.brandName}</span>
                  </div>
                  <p className="flex items-start gap-2 text-xs text-slate-300">
                    <MapPin className="size-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{activeBusiness?.address || showcase.address}</span>
                  </p>
                  <p className="flex items-center gap-2 text-xs text-slate-300 tabular-nums">
                    <Clock className="size-4 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{showcase.hours}</span>
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                {bookingBusiness ? (
                  <BookingWidget
                    key={bookingBusiness.id}
                    business={bookingBusiness}
                    preselectedServiceId={selectedServiceId}
                    initialRefCode={activeRefCode}
                    currentUser={user}
                    onBookingCompleted={() => refreshEcosystem()}
                  />
                ) : (
                  <div className="rounded-2xl border border-white/15 bg-black/40 p-8 text-center space-y-3">
                    <p className="text-sm text-slate-300">
                      Danh mục này chưa có đối tác hoạt động. Bạn có thể đăng ký doanh nghiệp ngay!
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('partner-portal')}
                      className="inline-flex min-h-10 items-center justify-center rounded-xl bg-white text-slate-950 px-5 py-2 text-sm font-medium "
                    >
                      Đăng ký Doanh nghiệp
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. FOOTER CHUYÊN NGÀNH ĐẦY ĐỦ (NHƯ FOOTER.JSX CỦA NHA KHOA) */}
      <footer id="lien-he" className="bg-[#0B111E] text-zinc-300 border-t border-white/25">
        <div className={`${showcase.heroBg} border-b border-white/10 py-8 sm:py-10 px-4 sm:px-6 lg:px-10 2xl:px-16`}>
          <div className="max-w-[1720px] mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Hỗ trợ đặt lịch &amp; Tư vấn 24/7
              </p>
              <h2 className="mt-1 text-xl sm:text-2xl font-bold text-white text-balance">
                Sẵn sàng trải nghiệm dịch vụ tại {showcase.brandName}?
              </h2>
              <p className="mt-1.5 text-sm text-white/80 leading-relaxed text-pretty">
                Đặt lịch trước ngay trên chuyên trang để được ưu tiên tiếp đón đúng khung giờ mong muốn.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => scrollToSection('#dat-lich-chuyen-trang')}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white hover:bg-slate-200 px-6 py-2.5 text-sm font-bold text-slate-950 whitespace-nowrap outline-none transition-colors shadow-xl"
              >
                <Calendar className="size-4 shrink-0" aria-hidden="true" />
                <span>Đặt lịch ngay</span>
              </button>
              <a
                href={showcase.phoneHref}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 hover:bg-white/15 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap outline-none transition-colors tabular-nums"
              >
                <Phone className={`size-4 ${showcase.accentText} shrink-0`} aria-hidden="true" />
                <span>Hotline: {showcase.phone}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 py-12 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <p className="font-bold text-base text-white">{showcase.brandName}</p>
                <p className="text-xs text-slate-400">{showcase.brandSubtitle}</p>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <MapPin className="size-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{showcase.address}</span>
                </li>
                <li className="flex items-center gap-2.5 tabular-nums">
                  <Phone className="size-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <span>Hotline: {showcase.phone}</span>
                </li>
                <li className="flex items-center gap-2.5 tabular-nums">
                  <Clock className="size-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <span>Giờ mở cửa: {showcase.hours}</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider pb-2 border-b border-white/10">
                Dịch vụ {category?.name}
              </h3>
              <ul className="flex flex-col gap-1 text-sm text-slate-400">
                {showcase.services.slice(0, 6).map((srv) => (
                  <li key={srv.id}>
                    <button
                      type="button"
                      onClick={() => handleBookService(srv.title)}
                      className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors"
                    >
                      <ChevronRight className="size-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="truncate">{srv.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider pb-2 border-b border-white/10">
                Hệ sinh thái ONE HUB
              </h3>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('collaborator')}
                  className="w-full p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.09] border border-white/15 text-zinc-200 flex items-center justify-between gap-3 text-xs outline-none transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-9 rounded-lg bg-black/50 text-amber-300 border border-white/10 flex items-center justify-center shrink-0">
                      <Users className="size-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-semibold text-white truncate">
                        Cổng Cộng tác viên (Affiliate &amp; QR)
                      </span>
                      <span className="block text-xs text-slate-400 truncate">
                        Lấy link &amp; mã QR giới thiệu nhận hoa hồng
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="size-4 text-slate-400 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('partner-portal')}
                  className="w-full p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.09] border border-white/15 text-zinc-200 flex items-center justify-between gap-3 text-xs outline-none transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-9 rounded-lg bg-black/50 text-zinc-300 border border-white/10 flex items-center justify-center shrink-0">
                      <Building2 className="size-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-semibold text-white truncate">
                        Cổng Doanh nghiệp ONE HUB
                      </span>
                      <span className="block text-xs text-slate-400 truncate">
                        Quản lý lịch hẹn, doanh thu &amp; đối tác
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="size-4 text-slate-400 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} {showcase.brandName} · Thành viên hệ sinh thái ONE HUB.</p>
            <p>{showcase.shortAddress}</p>
          </div>
        </div>
      </footer>

      {/* 8. THANH CTA CỐ ĐỊNH ĐÁY CHO ĐIỆN THOẠI */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/15 bg-[#0F172A]/75 backdrop-blur-xl px-4 py-2.5 md:hidden">
        <div className="grid grid-cols-2 gap-2.5 max-w-lg mx-auto">
          <a
            href={showcase.phoneHref}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl px-3 py-2 text-sm font-medium text-slate-100 whitespace-nowrap outline-none hover:bg-black/40 tabular-nums"
          >
            <Phone className="size-4 text-slate-300 shrink-0" aria-hidden="true" />
            <span>{showcase.phone}</span>
          </a>
          <button
            type="button"
            onClick={() => scrollToSection('#dat-lich-chuyen-trang')}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white text-slate-950 px-3 py-2 text-sm font-medium  whitespace-nowrap outline-none hover:bg-slate-200"
          >
            <Calendar className="size-4 shrink-0" aria-hidden="true" />
            <span>Đặt lịch ngay</span>
          </button>
        </div>
      </div>
    </div>
  );
}
