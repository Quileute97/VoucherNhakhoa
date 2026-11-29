import React from 'react';
import {
  ArrowRight,
  Building2,
  Users,
  QrCode,
  TrendingUp,
  Stethoscope,
  ShieldCheck,
} from 'lucide-react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import CategoryGrid from './shared/CategoryGrid.jsx';
import BusinessCard from './shared/BusinessCard.jsx';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Khám phá dịch vụ',
    desc: 'Tìm kiếm dịch vụ từ nha khoa, dinh dưỡng, studio đến âm nhạc và đào tạo kinh doanh.',
  },
  {
    step: '02',
    title: 'Chọn đối tác uy tín',
    desc: 'So sánh hồ sơ cơ sở đã xác thực, bảng giá niêm yết và đánh giá thực tế.',
  },
  {
    step: '03',
    title: 'Đặt lịch dễ dàng',
    desc: 'Chọn khung giờ phù hợp và áp dụng mã giới thiệu chỉ trong chưa đầy 30 giây.',
  },
  {
    step: '04',
    title: 'Trải nghiệm dịch vụ',
    desc: 'Check-in bằng mã QR điện tử, không phải chờ đợi tại quầy tiếp nhận.',
  },
  {
    step: '05',
    title: 'Đánh giá & Chia sẻ',
    desc: 'Lưu lịch sử trên một tài khoản duy nhất và giới thiệu bạn bè cùng nhận ưu đãi.',
  },
];

const PARTNER_PILLARS = [
  {
    icon: Building2,
    title: 'Đăng ký Doanh nghiệp',
    desc: 'Đưa dịch vụ lên ONE HUB, quản lý chi nhánh, nhân sự và lịch hẹn hoàn toàn độc lập.',
    actionLabel: 'Mở cổng Doanh nghiệp',
    targetRoute: 'partner-portal',
  },
  {
    icon: Users,
    title: 'Trở thành Cộng tác viên',
    desc: 'Đăng ký một lần duy nhất, tham gia giới thiệu cho nhiều thương hiệu đa lĩnh vực.',
    actionLabel: 'Tham gia mạng lưới CTV',
    targetRoute: 'collaborator',
  },
  {
    icon: QrCode,
    title: 'Quản lý mã giới thiệu & QR',
    desc: 'Tạo đường dẫn đặt lịch và thẻ QR cá nhân hoá, bảo toàn ghi nhận nguồn khách hàng.',
    actionLabel: 'Tạo thẻ QR 4K',
    targetRoute: 'generator',
  },
  {
    icon: TrendingUp,
    title: 'Theo dõi hoa hồng minh bạch',
    desc: 'Tự động tính toán hoa hồng theo từng doanh nghiệp ngay khi lịch hẹn hoàn tất.',
    actionLabel: 'Xem bảng hoa hồng',
    targetRoute: 'collaborator',
  },
];

export default function OneHubHome({ onNavigate }) {
  const { categories, businesses } = useOneHub();
  const featuredBusinesses = businesses.filter((b) => b.isFeatured).slice(0, 6);

  return (
    <div className="text-slate-100">
      {/* B. HERO SECTION — Moody Glass Luxury Workspace đồng bộ 100% với /tao-voucher */}
      <section className="relative overflow-hidden border-b border-white/10 py-14 sm:py-20 lg:py-24">
        <div
          className="absolute inset-0 bg-cover bg-center z-0"
          style={{
            backgroundImage: "url('/desk-bg.jpg')",
            filter: 'brightness(0.28) contrast(1.15) saturate(1.1)',
            transform: 'scale(1.04)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090D14] via-[#090D14]/75 to-black/75 z-0 backdrop-blur-[6px]" />

        <div className="relative z-10 max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-300 backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-[#FF5722]" aria-hidden="true" />
                <span>ONE HUB DIGITAL ECOSYSTEM</span>
              </span>

              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-white leading-[1.1] text-balance">
                Một điểm chạm.
                <br />
                Mọi trải nghiệm.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl text-pretty">
                Khám phá dịch vụ – Kết nối cộng đồng – Đặt lịch dễ dàng. Hệ sinh thái hợp nhất kết nối khách hàng, doanh nghiệp uy tín và mạng lưới cộng tác viên trên một nền tảng duy nhất.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-slate-950 whitespace-nowrap outline-none hover:bg-slate-200 transition-all shadow-xl"
                >
                  <span>Khám phá dịch vụ</span>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('partner-portal')}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 backdrop-blur-md px-6 py-3 text-sm font-semibold text-white whitespace-nowrap outline-none hover:bg-white/20 transition-colors"
                >
                  <span>Trở thành đối tác</span>
                </button>
              </div>

              {/* 5-segment progress aesthetic strip inspired by /tao-voucher */}
              <div className="mt-10 pt-6 border-t border-white/10 grid grid-cols-3 gap-6 w-full max-w-lg">
                <div>
                  <span className="block text-2xl font-bold text-white tabular-nums font-mono">
                    {categories.length}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-400">Chuyên ngành</span>
                </div>
                <div>
                  <span className="block text-2xl font-bold text-white tabular-nums font-mono">
                    {businesses.length}+
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-400">Đối tác xác thực</span>
                </div>
                <div>
                  <span className="block text-2xl font-bold text-[#FF5722] tabular-nums font-mono">
                    1 ID
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-400">Tài khoản thống nhất</span>
                </div>
              </div>
            </div>

            {/* Right Glassmorphic 5-Vertical Bento Photo Showcase (No bottom text lines) */}
            <div className="lg:col-span-5">
              <div className="glass-panel-glow rounded-3xl p-3.5 sm:p-4 space-y-3">
                {/* Hàng 1: 2 ảnh lớn (Dental Care & Weight Control) */}
                <div className="grid grid-cols-2 gap-3">
                  {categories.slice(0, 2).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onNavigate('category-vertical', { category: cat.slug })}
                      className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-900 border border-white/10 text-left outline-none focus:border-[#FF5722]"
                    >
                      <img
                        src={cat.coverImageUrl}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-[transform,scale] duration-300 group-hover:scale-105"
                        onError={(e) => {
                          e.target.src = '/hhdental/hero-implant.webp';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                      <span className="absolute bottom-2.5 left-2.5 inline-flex items-center rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-2.5 py-1 text-xs font-semibold text-white">
                        {cat.name}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Hàng 2: 3 ảnh (Studio, Live Music & Business Training) */}
                <div className="grid grid-cols-3 gap-3">
                  {categories.slice(2, 5).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onNavigate('category-vertical', { category: cat.slug })}
                      className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-900 border border-white/10 text-left outline-none focus:border-[#FF5722]"
                    >
                      <img
                        src={cat.coverImageUrl}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-[transform,scale] duration-300 group-hover:scale-105"
                        onError={(e) => {
                          e.target.src = '/hhdental/hero-implant.webp';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                      <span className="absolute bottom-2 left-2 right-2 truncate inline-flex items-center rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-white w-fit max-w-[calc(100%-1rem)]">
                        {cat.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. SERVICE CATEGORIES (5 Configurable Verticals) */}
      <section className="py-16 sm:py-20 border-b border-white/10">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                Hệ sinh thái đa ngành
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
                Khám phá 5 chuyên trang dịch vụ trên ONE HUB
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-400 text-pretty">
                Bấm vào bất kỳ ngành nào để mở chuyên trang riêng đầy đủ bảng giá, quy trình và đặt lịch trực tiếp.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap outline-none hover:bg-white/15 transition-colors shrink-0"
            >
              <span>Xem tất cả dịch vụ</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>

          <CategoryGrid
            categories={categories}
            onSelectCategory={(cat) => onNavigate('category-vertical', { category: cat.slug })}
          />
        </div>
      </section>

      {/* D. FEATURED BUSINESSES */}
      <section className="py-16 sm:py-20 border-b border-white/10 bg-black/20">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Đối tác tiêu biểu
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
                Thương hiệu &amp; Cơ sở dịch vụ nổi bật
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-400 text-pretty">
                Các đơn vị đã xác thực pháp lý, công khai bảng giá dịch vụ và sẵn sàng nhận lịch hẹn trực tuyến.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('dental-vertical')}
              className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/15 px-4 py-2 text-xs font-semibold text-teal-300 whitespace-nowrap outline-none hover:bg-teal-500/25 transition-colors shrink-0"
            >
              <ShieldCheck className="size-4" aria-hidden="true" />
              <span>Chuyên trang Nha Khoa HH Dental</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredBusinesses.map((biz) => (
              <BusinessCard
                key={biz.id}
                business={biz}
                onViewBusiness={(b) =>
                  b.slug === 'hh-dental'
                    ? onNavigate('dental-vertical')
                    : onNavigate('business-profile', { slug: b.slug })
                }
                onBookBusiness={(b) =>
                  b.slug === 'hh-dental'
                    ? onNavigate('dental-vertical')
                    : onNavigate('category-vertical', {
                        category: b.categories?.[0]?.slug || 'weight-control',
                      })
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* E. HOW ONE HUB WORKS (5 Steps) */}
      <section id="ve-onehub" className="py-16 sm:py-20 border-b border-white/10">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
              Quy trình vận hành
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
              ONE HUB hoạt động như thế nào?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-400">
              Năm bước liền mạch từ lúc tìm kiếm dịch vụ đến khi hoàn tất trải nghiệm và kết nối cộng đồng.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="glass-panel rounded-2xl p-5 flex flex-col gap-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="size-6 rounded-full bg-white text-slate-950 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {item.step}
                  </span>
                  <div className="h-1 flex-1 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-1/2 rounded-full bg-[#FF5722]" />
                  </div>
                </div>
                <h3 className="text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed line-clamp-3 text-pretty">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. PARTNER & COLLABORATOR SECTION */}
      <section className="py-16 sm:py-20">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="glass-panel-glow rounded-3xl p-6 sm:p-10 lg:p-12">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#FF5722]">
                Hợp tác tăng trưởng bền vững
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white text-balance">
                Mở rộng doanh thu cùng mạng lưới Doanh nghiệp &amp; Cộng tác viên ONE HUB
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed text-pretty">
                Kiến trúc đa doanh nghiệp phân tách dữ liệu độc lập, ghi nhận nguồn giới thiệu xuyên suốt và tự động tính toán hoa hồng minh bạch.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {PARTNER_PILLARS.map((pillar) => {
                const IconComp = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-white/10 bg-black/35 p-5 flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="size-9 rounded-xl bg-white/10 text-teal-300 border border-white/10 flex items-center justify-center mb-3">
                        <IconComp className="size-4" aria-hidden="true" />
                      </div>
                      <h3 className="text-base font-semibold text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-400 leading-relaxed line-clamp-3 text-pretty">
                        {pillar.desc}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate(pillar.targetRoute)}
                      className="inline-flex min-h-9 w-fit items-center gap-1.5 text-xs font-semibold text-white hover:text-[#FF5722] outline-none whitespace-nowrap transition-colors"
                    >
                      <span>{pillar.actionLabel}</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
