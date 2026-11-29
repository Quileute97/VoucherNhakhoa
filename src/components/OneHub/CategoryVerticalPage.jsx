import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Star,
  Sparkles,
  Clock,
} from 'lucide-react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import { getBusinesses } from '../../services/onehubService.js';
import { CategoryIcon } from './shared/CategoryGrid.jsx';
import ServiceCard from './shared/ServiceCard.jsx';
import BusinessCard from './shared/BusinessCard.jsx';
import BookingWidget from './shared/BookingWidget.jsx';

const VERTICAL_CONTENT = {
  'weight-control': {
    eyebrow: 'ONE HUB · WEIGHT CONTROL & NUTRITION',
    headline: 'Kiểm soát cân nặng khoa học, tối ưu vóc dáng & chuyển hoá bền vững',
    subheadline:
      'Phân tích chỉ số cơ – mỡ nội tạng đa tần, xây dựng lộ trình dinh dưỡng cá nhân hoá 1:1 cùng chuyên gia mà không cần nhịn ăn cực đoan.',
    ctaLabel: 'Đặt lịch đo InBody & Tư vấn',
    highlights: [
      'Đo thành phần cơ thể InBody chuẩn y học',
      'Thực đơn cá nhân hoá theo thể trạng & lịch sinh hoạt',
      'Theo dõi tiến độ hàng tuần cùng chuyên gia dinh dưỡng',
    ],
    steps: [
      { num: '01', title: 'Đo chỉ số cơ thể', desc: 'Phân tích tỷ lệ cơ, mỡ nội tạng và tốc độ chuyển hoá cơ bản.' },
      { num: '02', title: 'Lập phác đồ dinh dưỡng', desc: 'Thiết kế chế độ ăn cân bằng, dễ áp dụng cho người bận rộn.' },
      { num: '03', title: 'Đồng hành 1:1', desc: 'Chuyên gia theo dõi nhật ký bữa ăn và điều chỉnh kịp thời.' },
      { num: '04', title: 'Duy trì vóc dáng', desc: 'Cân bằng thói quen lâu dài, ngăn ngừa tăng cân trở lại.' },
    ],
  },
  studio: {
    eyebrow: 'ONE HUB · CREATIVE & RECORDING STUDIO',
    headline: 'Không gian thu âm, sản xuất âm nhạc & sáng tạo nội dung chuẩn phòng thu',
    subheadline:
      'Trang bị hệ thống micro condenser cao cấp, cách âm tiêu chuẩn và ekip kỹ thuật viên hỗ trợ trọn gói từ thu vocal, podcast đến quay dựng đa góc máy.',
    ctaLabel: 'Đặt lịch thuê phòng thu ngay',
    highlights: [
      'Phòng thu cách âm tiêu chuẩn & thiết bị thu cao cấp',
      'Kỹ thuật viên âm thanh đồng hành trực tiếp trong ca thu',
      'Bàn giao file multitrack & bản mix/master nhanh chóng',
    ],
    steps: [
      { num: '01', title: 'Chọn gói & Giờ thu', desc: 'Đặt lịch ca thu vocal, podcast hoặc quay dựng video trực tuyến.' },
      { num: '02', title: 'Setup thiết bị sẵn sàng', desc: 'Kỹ thuật viên chuẩn bị micro, ánh sáng và bối cảnh trước giờ hẹn.' },
      { num: '03', title: 'Thực hiện & Giám sát', desc: 'Ghi âm/ghi hình chuẩn xác với sự hỗ trợ biên tập trực tiếp.' },
      { num: '04', title: 'Hậu kỳ & Bàn giao', desc: 'Mix/master âm thanh, dựng hình và gửi file chất lượng cao.' },
    ],
  },
  'live-music': {
    eyebrow: 'ONE HUB · ACOUSTIC CAFE & LIVE MUSIC',
    headline: 'Trải nghiệm đêm nhạc Acoustic & Không gian Live Music đầy cảm xúc',
    subheadline:
      'Đặt bàn giữ chỗ vị trí đẹp hướng sân khấu, thưởng thức ban nhạc trình diễn trực tiếp mỗi tối cùng thực đơn đồ uống thủ công tinh tế.',
    ctaLabel: 'Đặt bàn đêm nhạc ngay',
    highlights: [
      'Giữ bàn ưu tiên gần sân khấu không phải chờ đợi',
      'Ban nhạc acoustic & khách mời biểu diễn mỗi tối',
      'Hỗ trợ đặt khu vực riêng cho sinh nhật & sự kiện nhóm',
    ],
    steps: [
      { num: '01', title: 'Chọn đêm nhạc & Địa điểm', desc: 'Xem lịch diễn acoustic tại các lounge & cafe âm nhạc uy tín.' },
      { num: '02', title: 'Đặt bàn giữ chỗ', desc: 'Chọn khung giờ và ghi chú số lượng khách hoặc yêu cầu bàn.' },
      { num: '03', title: 'Check-in bằng mã QR', desc: 'Đưa mã đặt bàn ONE HUB tại quầy để vào vị trí đã giữ sẵn.' },
      { num: '04', title: 'Thưởng thức trọn vẹn', desc: 'Hòa mình vào không gian âm nhạc mộc mạc và kết nối bạn bè.' },
    ],
  },
  'business-training': {
    eyebrow: 'ONE HUB · BUSINESS TRAINING & NETWORKING',
    headline: 'Đào tạo kinh doanh thực chiến, Workshop chuyên sâu & Kết nối B2B',
    subheadline:
      'Nâng cấp tư duy quản trị, xây dựng hệ thống bán hàng – CTV tự động và mở rộng mạng lưới đối tác doanh nghiệp trong cùng hệ sinh thái ONE HUB.',
    ctaLabel: 'Đăng ký tham dự Workshop',
    highlights: [
      'Chương trình thực chiến từ các nhà sáng lập & chuyên gia',
      'Phiên kết nối giao thương B2B trực tiếp với chủ doanh nghiệp',
      'Tài liệu mẫu & công cụ áp dụng ngay cho đội ngũ',
    ],
    steps: [
      { num: '01', title: 'Chọn chuyên đề phù hợp', desc: 'Lựa chọn workshop tăng trưởng, quản trị hoặc phiên B2B Matching.' },
      { num: '02', title: 'Đăng ký giữ suất', desc: 'Giữ chỗ trực tuyến và nhận mã vé QR check-in tức thì.' },
      { num: '03', title: 'Tham dự & Thực hành', desc: 'Học tập tình huống thực tế và trao đổi trực tiếp với diễn giả.' },
      { num: '04', title: 'Kết nối cộng đồng', desc: 'Mở rộng hợp tác chéo cùng các doanh nghiệp trên ONE HUB.' },
    ],
  },
};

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
  const [selectedBizId, setSelectedBizId] = useState(businesses[0]?.id || '');
  const [selectedServiceId, setSelectedServiceId] = useState(initialServiceId || '');

  useEffect(() => {
    const nextList = getBusinesses({ categorySlug: category?.slug || categorySlug });
    if (nextList.length > 0 && !nextList.some((b) => b.id === selectedBizId)) {
      setSelectedBizId(nextList[0].id);
      setSelectedServiceId(nextList[0].services?.[0]?.id || '');
    }
  }, [category?.slug, categorySlug, selectedBizId, version]);

  const activeBusiness =
    businesses.find((b) => b.id === selectedBizId) || businesses[0] || null;

  const allVerticalServices = businesses.flatMap((biz) =>
    (biz.services || []).map((srv) => ({
      ...srv,
      businessId: biz.id,
      businessName: biz.name,
      businessSlug: biz.slug,
    }))
  );

  const meta = VERTICAL_CONTENT[category?.slug] || {
    eyebrow: `ONE HUB · ${(category?.name || 'DỊCH VỤ').toUpperCase()}`,
    headline: `${category?.name} – ${category?.nameVi}`,
    subheadline:
      category?.shortDescription ||
      'Khám phá dịch vụ uy tín và đặt lịch trực tiếp ngay trên chuyên trang ONE HUB.',
    ctaLabel: 'Đặt lịch trải nghiệm ngay',
    highlights: [
      'Đối tác dịch vụ được xác thực rõ ràng trên ONE HUB',
      'Bảng giá minh bạch, đặt lịch nhanh dưới 30 giây',
      'Áp dụng mã giới thiệu & nhận mã QR check-in tức thì',
    ],
    steps: [
      { num: '01', title: 'Chọn dịch vụ', desc: 'Tham khảo các gói dịch vụ niêm yết công khai trên chuyên trang.' },
      { num: '02', title: 'Chọn ngày & giờ', desc: 'Lựa chọn khung giờ linh hoạt phù hợp với lịch cá nhân.' },
      { num: '03', title: 'Xác nhận mã QR', desc: 'Nhận phiếu hẹn điện tử ngay sau khi gửi thông tin.' },
      { num: '04', title: 'Trải nghiệm & Đánh giá', desc: 'Check-in nhanh tại cơ sở và lưu lịch sử trên ONE HUB.' },
    ],
  };

  const scrollToBooking = (bizId, srvId) => {
    if (bizId) setSelectedBizId(bizId);
    if (srvId) setSelectedServiceId(srvId);
    const el = document.querySelector('#dat-lich-chuyen-trang');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-white text-zinc-950" data-version={version}>
      {/* Top Vertical Bar & Quick Category Switcher */}
      <div className="border-b border-zinc-200/80 bg-zinc-50/80">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 outline-none"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Trang chủ ONE HUB</span>
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-clean">
            {categories.map((cat) => {
              const isCurrent = cat.slug === category?.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate('category-vertical', { category: cat.slug })}
                  className={`inline-flex h-8 shrink-0 items-center rounded-full px-3 text-xs font-medium whitespace-nowrap outline-none transition-colors ${
                    isCurrent
                      ? 'bg-zinc-950 text-white'
                      : 'bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 1. DEDICATED VERTICAL HERO */}
      <section className="border-b border-zinc-200/80 bg-white py-12 sm:py-16 lg:py-20">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col items-start">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-800">
                <CategoryIcon iconName={category?.iconName} className="size-3.5" />
                <span>{meta.eyebrow}</span>
              </div>

              <h1 className="mt-4 text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-zinc-950 leading-[1.15] text-balance">
                {meta.headline}
              </h1>

              <p className="mt-4 text-base text-zinc-600 leading-relaxed max-w-2xl text-pretty">
                {meta.subheadline}
              </p>

              {/* Subcategory Pills */}
              {category?.subcategories?.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {category.subcategories.map((sub) => (
                    <span
                      key={sub}
                      className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => scrollToBooking()}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap outline-none hover:bg-zinc-800 transition-colors"
                >
                  <Calendar className="size-4 shrink-0" aria-hidden="true" />
                  <span>{meta.ctaLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const el = document.querySelector('#dich-vu-chuyen-trang');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-zinc-900 whitespace-nowrap outline-none hover:bg-zinc-50 transition-colors"
                >
                  <span>Xem bảng giá dịch vụ</span>
                </button>
              </div>

              <ul className="mt-8 pt-6 border-t border-zinc-100 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full text-xs text-zinc-600">
                {meta.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="size-4 text-zinc-900 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-zinc-200/90 bg-zinc-50 p-3.5 sm:p-4">
                <div className="aspect-[16/11] w-full rounded-2xl overflow-hidden bg-zinc-200">
                  <img
                    src={category?.coverImageUrl}
                    alt={category?.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = '/hhdental/hero-implant.webp';
                    }}
                  />
                </div>
                <div className="mt-3 px-1 flex items-center justify-between gap-3 text-xs text-zinc-600">
                  <span className="font-medium text-zinc-900 truncate">
                    {category?.nameVi}
                  </span>
                  <span className="rounded-full bg-white border border-zinc-200 px-2.5 py-0.5 font-medium text-zinc-800 tabular-nums shrink-0">
                    {businesses.length} cơ sở sẵn sàng
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SERVICES IN THIS VERTICAL (Click books directly inside this page!) */}
      <section id="dich-vu-chuyen-trang" className="py-14 sm:py-18 bg-zinc-50/70 border-b border-zinc-200/80">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Bảng giá &amp; Gói trải nghiệm
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-zinc-950">
              Dịch vụ nổi bật thuộc {category?.name}
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600">
              Chọn dịch vụ bên dưới để tự động điền sẵn vào khung đặt lịch ngay trong chuyên trang này.
            </p>
          </div>

          {allVerticalServices.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center space-y-3">
              <p className="text-sm text-zinc-600">
                Danh mục này đang mở đăng ký đối tác cung cấp dịch vụ mới trên ONE HUB.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('partner-portal')}
                className="inline-flex min-h-10 items-center justify-center rounded-xl bg-zinc-950 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-800"
              >
                Đăng ký Doanh nghiệp vào mục {category?.name}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {allVerticalServices.map((srv) => (
                <ServiceCard
                  key={srv.id}
                  service={srv}
                  businessName={srv.businessName}
                  onBook={() => scrollToBooking(srv.businessId, srv.id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. VERIFIED PROVIDERS IN THIS VERTICAL */}
      {businesses.length > 0 && (
        <section className="py-14 sm:py-18 bg-white border-b border-zinc-200/80">
          <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 space-y-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Cơ sở cung cấp dịch vụ
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-zinc-950">
                Đối tác {category?.name} đã xác thực
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {businesses.map((biz) => (
                <BusinessCard
                  key={biz.id}
                  business={biz}
                  onViewBusiness={(b) => onNavigate('business-profile', { slug: b.slug })}
                  onBookBusiness={(b) => scrollToBooking(b.id, b.services?.[0]?.id || '')}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. PROCESS / EXPERIENCE STEPS */}
      <section className="py-14 sm:py-16 bg-zinc-50/70 border-b border-zinc-200/80">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Quy trình trải nghiệm
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-zinc-950">
              4 bước đặt lịch &amp; sử dụng dịch vụ {category?.name}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {meta.steps.map((st) => (
              <div
                key={st.num}
                className="rounded-2xl border border-zinc-200/80 bg-white p-5 flex flex-col gap-1.5"
              >
                <span className="font-mono text-xs font-bold text-zinc-400 tabular-nums">
                  BƯỚC {st.num}
                </span>
                <h3 className="text-base font-semibold text-zinc-950">{st.title}</h3>
                <p className="text-sm text-zinc-600 leading-relaxed text-pretty">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. EMBEDDED BOOKING SECTION DIRECTLY INSIDE THIS VERTICAL PAGE */}
      <section id="dat-lich-chuyen-trang" className="py-14 sm:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Info & Provider Selector */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  <span>Đặt lịch ngay trên chuyên trang</span>
                </span>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-zinc-950">
                  Giữ lịch hẹn {category?.name}
                </h2>
                <p className="mt-2 text-sm text-zinc-600 leading-relaxed text-pretty">
                  Điền thông tin bên cạnh để giữ chỗ trực tiếp với cơ sở. Hệ thống tự động cấp mã QR check-in và bảo toàn quyền lợi mã giới thiệu (nếu có).
                </p>
              </div>

              {businesses.length > 1 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Chọn cơ sở thực hiện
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
                              ? 'border-zinc-950 bg-zinc-950 text-white'
                              : 'border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold truncate">{biz.name}</span>
                            <span className="inline-flex items-center gap-1 text-xs tabular-nums shrink-0">
                              <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                              <span>{biz.ratingAvg}</span>
                            </span>
                          </div>
                          <p
                            className={`mt-1 text-xs truncate ${
                              active ? 'text-zinc-300' : 'text-zinc-500'
                            }`}
                          >
                            {biz.address}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeBusiness && (
                <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 p-5 space-y-3 text-sm">
                  <div className="flex items-center gap-2 font-semibold text-zinc-950">
                    <ShieldCheck className="size-4 text-zinc-900 shrink-0" aria-hidden="true" />
                    <span>{activeBusiness.name}</span>
                  </div>
                  <p className="flex items-start gap-2 text-xs text-zinc-600">
                    <MapPin className="size-4 text-zinc-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{activeBusiness.address}</span>
                  </p>
                  {activeBusiness.locations?.[0]?.openingHours && (
                    <p className="flex items-center gap-2 text-xs text-zinc-600 tabular-nums">
                      <Clock className="size-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>{activeBusiness.locations[0].openingHours}</span>
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Right Embedded BookingWidget */}
            <div className="lg:col-span-7">
              {activeBusiness ? (
                <BookingWidget
                  key={activeBusiness.id}
                  business={activeBusiness}
                  preselectedServiceId={selectedServiceId}
                  initialRefCode={activeRefCode}
                  currentUser={user}
                  onBookingCompleted={() => refreshEcosystem()}
                />
              ) : (
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-8 text-center text-sm text-zinc-500">
                  Hiện chưa có cơ sở hoạt động trong chuyên mục này.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
