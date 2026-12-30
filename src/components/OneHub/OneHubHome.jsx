import React from 'react';
import {
  ArrowRight,
  Building2,
  Users,
  QrCode,
  TrendingUp,
  Stethoscope,
  ShieldCheck,
  Gift,
} from 'lucide-react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import CategoryGrid from './shared/CategoryGrid.jsx';
import BusinessCard from './shared/BusinessCard.jsx';
import HeroVoucher500kCard, {
  Voucher500kCelebrationModal,
} from './shared/HeroVoucher500kCard.jsx';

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
    title: 'Đăng ký Thương hiệu (Brand)',
    desc: 'Đưa sản phẩm & dịch vụ lên OneTouch, tự tạo Landing Page chuẩn chuyên nghiệp hoàn toàn độc lập.',
    actionLabel: 'Mở cổng Thương hiệu (Brand)',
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
    desc: 'Tự động tính toán hoa hồng theo từng Thương hiệu (Brand) ngay khi lịch hẹn hoàn tất.',
    actionLabel: 'Xem bảng hoa hồng',
    targetRoute: 'collaborator',
  },
];

export default function OneHubHome({ onNavigate }) {
  const { categories, businesses, activeVoucher, claimVoucher500k } = useOneHub();
  const featuredBusinesses = businesses.filter((b) => b.isFeatured).slice(0, 6);

  return (
    <div className="text-slate-100">
      {/* Hiệu ứng pháo hoa & Modal chúc mừng giảm 500.000 đồng khi quét QR hoặc mở link mời */}
      <Voucher500kCelebrationModal onNavigate={onNavigate} />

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
          {/* Active 500.000đ Voucher Ribbon when claimed */}
          {activeVoucher && (
            <div className="mb-8 rounded-2xl border border-[#cfb06c]/45 bg-gradient-to-r from-[#cfb06c]/20 via-[#FF5722]/15 to-teal-500/15 backdrop-blur-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-white">
                <span className="size-8 rounded-xl bg-[#cfb06c]/25 border border-[#cfb06c]/40 flex items-center justify-center text-[#f5d78e] shrink-0">
                  <Gift className="size-4" aria-hidden="true" />
                </span>
                <span>
                  Đã kích hoạt <strong>Voucher giảm 500.000 đồng</strong> (Mã lời mời:{' '}
                  <span className="font-mono text-[#f5d78e]">#{activeVoucher.inviterRef}</span>) cho tài khoản đặt lịch của bạn!
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    claimVoucher500k(
                      activeVoucher.inviterRef,
                      activeVoucher.targetBusinessSlug || ''
                    )
                  }
                  className="h-8 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 px-3 text-xs font-semibold text-white transition-colors"
                >
                  Xem hiệu ứng
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('booking', {
                      ref: activeVoucher.inviterRef,
                      business: activeVoucher.targetBusinessSlug || '',
                    })
                  }
                  className="h-8 rounded-full bg-white hover:bg-slate-200 px-3.5 text-xs font-bold text-slate-950 transition-colors"
                >
                  Dùng ngay →
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col items-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-300 backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-[#FF5722]" aria-hidden="true" />
                <span>ONETOUCH · ĐIỂM KẾT NỐI ĐA THƯƠNG HIỆU (BRAND)</span>
              </span>

              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-white leading-[1.1] text-balance">
                Một điểm chạm.
                <br />
                Mọi trải nghiệm.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl text-pretty">
                Nền tảng kết nối đa Thương hiệu (Brand) OneTouch — quy tụ Nha khoa, New Hair Salon, Dinh dưỡng, Studio, Live Music &amp; Đào tạo với một biểu mẫu đặt lịch thống nhất.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => onNavigate('booking')}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-slate-950 whitespace-nowrap outline-none hover:bg-slate-200 transition-all shadow-xl"
                >
                  <span>Đặt lịch đa đối tác</span>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('category-vertical', { category: 'new-hair-salon' })}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#cfb06c]/40 bg-[#cfb06c]/15 backdrop-blur-md px-6 py-3 text-sm font-semibold text-[#f5d78e] whitespace-nowrap outline-none hover:bg-[#cfb06c]/25 transition-colors"
                >
                  <span>New Hair Salon</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('partner-portal')}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-teal-500/35 bg-teal-500/15 backdrop-blur-md px-6 py-3 text-sm font-semibold text-teal-200 whitespace-nowrap outline-none hover:bg-teal-500/25 transition-colors"
                >
                  <span>Cổng Thương hiệu (Brand)</span>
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

            {/* Right VIP 500.000đ Discount Voucher Card + Invite Link & QR */}
            <div className="lg:col-span-6">
              <HeroVoucher500kCard />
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
                Hệ sinh thái đa ngành · OneTouch
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
                Khám phá {categories.length} chuyên trang dịch vụ trên OneTouch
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
              <span>Chuyên trang Nha Khoa Toàn Mỹ</span>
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
                    : b.slug === 'new-hair-salon'
                      ? onNavigate('category-vertical', { category: 'new-hair-salon' })
                      : onNavigate('business-profile', { slug: b.slug })
                }
                onBookBusiness={(b) =>
                  onNavigate('booking', { business: b.slug })
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* E. HOW TOÀN MỸ GROUP WORKS (5 Steps) */}
      <section id="ve-onehub" className="py-16 sm:py-20 border-b border-white/10">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
              Quy trình vận hành
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
              Toàn Mỹ Group hoạt động như thế nào?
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
    </div>
  );
}
