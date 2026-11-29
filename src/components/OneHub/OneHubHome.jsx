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
    actionLabel: 'Tạo link & mã QR',
    targetRoute: 'collaborator',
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
    <div className="bg-white text-zinc-950">
      {/* B. HERO SECTION — Premium Minimalist ONE HUB Visual Concept */}
      <section className="border-b border-zinc-200/80 bg-white py-14 sm:py-20 lg:py-24">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-800">
                <span>ONE HUB DIGITAL ECOSYSTEM</span>
              </span>

              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-zinc-950 leading-[1.1] text-balance">
                Một điểm chạm.
                <br />
                Mọi trải nghiệm.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl text-pretty">
                Khám phá dịch vụ – Kết nối cộng đồng – Đặt lịch dễ dàng. Hệ sinh thái hợp nhất kết nối khách hàng, doanh nghiệp uy tín và mạng lưới cộng tác viên trên một nền tảng duy nhất.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap outline-none hover:bg-zinc-800 transition-colors"
                >
                  <span>Khám phá dịch vụ</span>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('partner-portal')}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-6 py-3 text-sm font-semibold text-zinc-900 whitespace-nowrap outline-none hover:bg-zinc-50 transition-colors"
                >
                  <span>Trở thành đối tác</span>
                </button>
              </div>

              {/* Quick Ecosystem Metrics */}
              <div className="mt-10 pt-6 border-t border-zinc-100 grid grid-cols-3 gap-6 w-full max-w-lg">
                <div>
                  <span className="block text-2xl font-bold text-zinc-950 tabular-nums">
                    {categories.length}
                  </span>
                  <span className="mt-0.5 block text-xs text-zinc-500">Lĩnh vực dịch vụ</span>
                </div>
                <div>
                  <span className="block text-2xl font-bold text-zinc-950 tabular-nums">
                    {businesses.length}+
                  </span>
                  <span className="mt-0.5 block text-xs text-zinc-500">Thương hiệu xác thực</span>
                </div>
                <div>
                  <span className="block text-2xl font-bold text-zinc-950 tabular-nums">1 ID</span>
                  <span className="mt-0.5 block text-xs text-zinc-500">Tài khoản xuyên suốt</span>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase: Flagship Dental Care + Ecosystem Preview */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-zinc-200/90 bg-zinc-50 p-4 sm:p-5 space-y-4">
                <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-zinc-200">
                  <img
                    src="/hhdental/hero-implant.webp"
                    alt="ONE HUB Flagship Dental Care"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-teal-700">
                      <Stethoscope className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Chuyên mục tiêu điểm · Dental Care</span>
                    </div>
                    <p className="mt-0.5 text-sm font-bold text-zinc-950 truncate">
                      Nha Khoa HH Dental · Tích hợp CRM trực tiếp
                    </p>
                    <p className="text-xs text-zinc-500 truncate">
                      Khám tổng quát &amp; chụp phim CT 3D 0đ · Quận 10, TP.HCM
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('dental-vertical')}
                    className="inline-flex min-h-10 items-center justify-center rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap outline-none hover:bg-zinc-800 transition-colors shrink-0"
                  >
                    Vào chuyên trang
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. SERVICE CATEGORIES (5 Configurable Verticals) */}
      <section className="py-16 sm:py-20 bg-zinc-50/70 border-b border-zinc-200/80">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Hệ sinh thái đa ngành
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-zinc-950 text-balance">
                Khám phá danh mục dịch vụ trên ONE HUB
              </h2>
              <p className="mt-2 text-sm sm:text-base text-zinc-600 text-pretty">
                Từ chăm sóc sức khoẻ nha khoa, kiểm soát cân nặng đến không gian sáng tạo âm nhạc và đào tạo doanh nghiệp.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 whitespace-nowrap outline-none hover:bg-zinc-50 transition-colors shrink-0"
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
      <section className="py-16 sm:py-20 bg-white border-b border-zinc-200/80">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Đối tác tiêu biểu
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-zinc-950 text-balance">
                Thương hiệu &amp; Cơ sở dịch vụ nổi bật
              </h2>
              <p className="mt-2 text-sm sm:text-base text-zinc-600 text-pretty">
                Các đơn vị đã xác thực pháp lý, công khai bảng giá dịch vụ và sẵn sàng nhận lịch hẹn trực tuyến.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('dental-vertical')}
              className="inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 whitespace-nowrap outline-none hover:bg-zinc-50 transition-colors shrink-0"
            >
              <ShieldCheck className="size-4 text-teal-700" aria-hidden="true" />
              <span>Xem chuyên trang Nha Khoa HH Dental</span>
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
      <section id="ve-onehub" className="py-16 sm:py-20 bg-zinc-50/70 border-b border-zinc-200/80">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Quy trình vận hành
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-zinc-950 text-balance">
              ONE HUB hoạt động như thế nào?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-zinc-600">
              Năm bước liền mạch từ lúc tìm kiếm dịch vụ đến khi hoàn tất trải nghiệm và kết nối cộng đồng.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-zinc-200/80 bg-white p-5 flex flex-col gap-2"
              >
                <span className="font-mono text-xs font-bold text-zinc-400 tabular-nums">
                  BƯỚC {item.step}
                </span>
                <h3 className="text-base font-semibold text-zinc-950">
                  {item.title}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed line-clamp-3 text-pretty">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. PARTNER & COLLABORATOR SECTION */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="rounded-3xl border border-zinc-200 bg-zinc-950 text-white p-6 sm:p-10 lg:p-12">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Hợp tác tăng trưởng bền vững
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white text-balance">
                Mở rộng doanh thu cùng mạng lưới Doanh nghiệp &amp; Cộng tác viên ONE HUB
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-zinc-300 leading-relaxed text-pretty">
                Kiến trúc đa doanh nghiệp phân tách dữ liệu độc lập, ghi nhận nguồn giới thiệu xuyên suốt và tự động tính toán hoa hồng minh bạch.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {PARTNER_PILLARS.map((pillar) => {
                const IconComp = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="size-9 rounded-xl bg-white/10 text-white flex items-center justify-center mb-3">
                        <IconComp className="size-4" aria-hidden="true" />
                      </div>
                      <h3 className="text-base font-semibold text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-zinc-300 leading-relaxed line-clamp-3 text-pretty">
                        {pillar.desc}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate(pillar.targetRoute)}
                      className="inline-flex min-h-9 w-fit items-center gap-1.5 text-xs font-semibold text-white hover:text-zinc-300 outline-none whitespace-nowrap"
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
