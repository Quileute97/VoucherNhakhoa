import React, { useState } from 'react';
import {
  ArrowLeft,
  Star,
  MapPin,
  Phone,
  ShieldCheck,
  Clock,
  Calendar,
  CheckCircle2,
  Award,
  Sparkles,
  Edit3,
  Package,
} from 'lucide-react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import {
  getBusinessBySlugOrId,
  addBusinessReview,
  canUserAccessBusiness,
} from '../../services/onehubService.js';
import { formatVnd } from './shared/BusinessCard.jsx';
import BookingWidget from './shared/BookingWidget.jsx';
import { normalizeEmbedImageUrl, handleEmbedImageError } from '../../utils/imageUrl.js';

/**
 * Mẫu Landing Page chung chuẩn OneTouch cho MỌI Doanh nghiệp (/doanh-nghiep/:slug)
 * Tự động đồng bộ 100% nội dung Giới thiệu doanh nghiệp, Sản phẩm & Giá gói từ Dashboard riêng của Doanh nghiệp.
 */
export default function BusinessProfilePage({
  businessSlug = 'hh-dental',
  initialServiceId = '',
  onNavigate,
}) {
  const { user, activeRefCode, refreshEcosystem, version } = useOneHub();
  const [selectedServiceId, setSelectedServiceId] = useState(initialServiceId || '');
  const [reviewForm, setReviewForm] = useState({
    reviewerName: user?.fullName || '',
    rating: 5,
    comment: '',
  });
  const [reviewNotice, setReviewNotice] = useState('');

  const business = getBusinessBySlugOrId(businessSlug);

  if (!business) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-white">Không tìm thấy Landing Page Thương hiệu (Brand)</h1>
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white text-slate-950 px-5 py-2 text-sm font-bold"
        >
          Quay lại Cổng kết nối OneTouch
        </button>
      </div>
    );
  }

  const canManage = user && canUserAccessBusiness(user, business.id, ['business_owner', 'business_manager']);
  const phoneHref = `tel:${String(business.phone || '0938033032').replace(/\s+/g, '')}`;
  const mainHours =
    business.metadata?.openingHours ||
    business.locations?.[0]?.openingHours ||
    '08:30 – 20:00 (Tất cả các ngày)';

  const highlights =
    Array.isArray(business.metadata?.highlights) && business.metadata.highlights.length > 0
      ? business.metadata.highlights
      : [
          'Đối tác xác thực trên cổng kết nối OneTouch',
          'Bảng giá sản phẩm & gói dịch vụ niêm yết công khai',
          'Đặt lịch giữ chỗ ưu tiên & check-in bằng mã QR',
        ];

  const scrollToBooking = (srvId = '') => {
    if (srvId) setSelectedServiceId(srvId);
    const el = document.getElementById('dat-lich-doanh-nghiep');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    try {
      addBusinessReview({
        businessId: business.id,
        reviewerName: reviewForm.reviewerName,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      setReviewForm((p) => ({ ...p, comment: '' }));
      setReviewNotice('Đã ghi nhận đánh giá của bạn.');
      refreshEcosystem();
      setTimeout(() => setReviewNotice(''), 3000);
    } catch (err) {
      setReviewNotice(err.message);
    }
  };

  return (
    <div className="bg-transparent text-slate-100" data-version={version}>
      {/* Top Context Strip + Owner Quick-Edit CTA */}
      <div className="border-b border-white/10 bg-white/[0.02]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 px-3 py-1.5 text-xs font-medium text-white outline-none transition-colors"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Cổng kết nối OneTouch</span>
          </button>

          <div className="flex items-center gap-2">
            {canManage && (
              <button
                type="button"
                onClick={() => onNavigate('partner-portal')}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#FF5722] hover:bg-[#F4511E] px-3.5 py-1.5 text-xs font-bold text-white shadow-md transition-colors"
              >
                <Edit3 className="size-3.5" aria-hidden="true" />
                <span>Chỉnh sửa trong Dashboard</span>
              </button>
            )}
            <a
              href={phoneHref}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 tabular-nums transition-colors"
            >
              <Phone className="size-3.5 text-teal-300" aria-hidden="true" />
              <span>{business.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* 1. HERO SECTION — MẪU LANDING PAGE CHUNG ONETOUCH */}
      <section className="relative border-b border-white/10 py-10 sm:py-16 lg:py-20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {(business.categories || []).map((c) => (
                  <span
                    key={c.id}
                    className="rounded-full border border-teal-500/30 bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300"
                  >
                    {c.name}
                  </span>
                ))}
                {business.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white">
                    <ShieldCheck className="size-3.5 text-teal-300" aria-hidden="true" />
                    <span>Đối tác OneTouch</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300 tabular-nums">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  <span>{business.ratingAvg}</span>
                  <span>({business.reviewCount})</span>
                </span>
              </div>

              {business.tagline && (
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#f5d78e] mb-2">
                  {business.tagline}
                </p>
              )}

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-white leading-[1.15] text-balance">
                {business.name}
              </h1>

              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl text-pretty">
                {business.description}
              </p>

              <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => scrollToBooking()}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white hover:bg-slate-200 px-6 py-2.5 text-sm font-bold text-slate-950 whitespace-nowrap outline-none transition-colors shadow-xl"
                >
                  <Calendar className="size-4 shrink-0" aria-hidden="true" />
                  <span>Đặt lịch tại {business.name}</span>
                </button>

                <a
                  href={phoneHref}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap outline-none transition-colors tabular-nums"
                >
                  <Phone className="size-4 text-teal-300 shrink-0" aria-hidden="true" />
                  <span>Hotline: {business.phone}</span>
                </a>
              </div>

              {/* 3 Trust Highlights (synced from Dashboard) */}
              <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 xl:grid-cols-3 gap-2.5 w-full text-xs sm:text-sm text-slate-200">
                {highlights.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="inline-flex items-center gap-2">
                    {idx === 0 ? (
                      <Award className="size-4 text-[#f5d78e] shrink-0" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="size-4 text-teal-300 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Showcase Card */}
            <div className="lg:col-span-5">
              <div className="glass-panel-glow rounded-3xl overflow-hidden">
                <div className="aspect-[16/11] w-full bg-slate-900 overflow-hidden">
                  <img
                    src={normalizeEmbedImageUrl(business.coverImageUrl) || '/hhdental/hero-implant.webp'}
                    alt={business.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    onError={(e) => handleEmbedImageError(e, business.coverImageUrl)}
                  />
                </div>
                <div className="px-5 py-4 border-t border-white/10 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate">{business.address}</p>
                    <p className="text-slate-400 truncate mt-0.5 tabular-nums">{mainHours}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs font-medium text-emerald-300 whitespace-nowrap">
                    Đang mở cửa
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DANH MỤC SẢN PHẨM & GIÁ GÓI SẢN PHẨM */}
      <section id="san-pham-goi-dich-vu" className="py-14 sm:py-20 border-b border-white/10">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-300">
                <Package className="size-3.5" aria-hidden="true" />
                <span>Sản phẩm &amp; Bảng giá gói niêm yết</span>
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
                Gói sản phẩm &amp; Dịch vụ tại {business.name}
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Chọn gói phù hợp để đặt lịch trước, hoặc để trống gói dịch vụ để được tư vấn trực tiếp tại cơ sở.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400 shrink-0">
              {business.services?.length || 0} gói sản phẩm / dịch vụ
            </span>
          </div>

          {!business.services?.length ? (
            <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
              Thương hiệu (Brand) đang cập nhật bảng giá gói sản phẩm. Bạn vẫn có thể đặt lịch tư vấn trực tiếp bên dưới.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {business.services.map((srv) => (
                <article
                  key={srv.id}
                  className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between transition-all hover:border-white/25"
                >
                  <div>
                    <div className="aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                      <img
                        src={
                          normalizeEmbedImageUrl(srv.imageUrl) ||
                          normalizeEmbedImageUrl(business.coverImageUrl) ||
                          '/hhdental/hero-implant.webp'
                        }
                        alt={srv.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        onError={(e) =>
                          handleEmbedImageError(e, srv.imageUrl || business.coverImageUrl)
                        }
                      />
                    </div>
                    <div className="p-5 pb-3 space-y-2">
                      <h3 className="text-base font-bold text-white line-clamp-2">{srv.name}</h3>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-extrabold text-[#f5d78e] tabular-nums">
                          {formatVnd(srv.defaultPrice)}
                        </span>
                        {srv.priceUnit && (
                          <span className="text-xs text-slate-400">/ {srv.priceUnit}</span>
                        )}
                      </div>
                      {srv.description && (
                        <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">
                          {srv.description}
                        </p>
                      )}
                      {srv.durationMinutes && (
                        <p className="text-xs text-slate-400 tabular-nums">
                          Thời lượng dự kiến: {srv.durationMinutes} phút
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2">
                    <button
                      type="button"
                      onClick={() => scrollToBooking(srv.id)}
                      className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 hover:bg-white hover:text-slate-950 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap outline-none transition-colors"
                    >
                      <Calendar className="size-4 shrink-0" aria-hidden="true" />
                      <span>Đặt lịch gói này</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. ĐẶT LỊCH TRỰC TIẾP & CHI NHÁNH HOẠT ĐỘNG */}
      <section id="dat-lich-doanh-nghiep" className="py-14 sm:py-20 border-b border-white/10 bg-black/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-300">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  <span>Đặt lịch trực tuyến OneTouch</span>
                </span>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white text-balance">
                  Giữ lịch hẹn tại {business.name}
                </h2>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  Điền thông tin để nhận mã QR Check-in ngay lập tức. Bạn có thể chọn gói sản phẩm mong muốn hoặc bỏ trống để được tư vấn tại cơ sở.
                </p>
              </div>

              {/* Branches */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Địa chỉ &amp; Chi nhánh ({business.locations?.length || 1})
                </h3>
                {(business.locations?.length ? business.locations : [{
                  id: 'main',
                  name: business.name,
                  address: business.address,
                  openingHours: mainHours,
                }]).map((loc) => (
                  <div
                    key={loc.id}
                    className="glass-panel rounded-2xl p-4 space-y-1.5 text-xs sm:text-sm"
                  >
                    <p className="font-semibold text-white">{loc.name}</p>
                    <p className="flex items-start gap-2 text-slate-300">
                      <MapPin className="size-4 text-teal-300 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{loc.address}</span>
                    </p>
                    <p className="flex items-center gap-2 text-slate-400 tabular-nums">
                      <Clock className="size-4 text-teal-300 shrink-0" aria-hidden="true" />
                      <span>{loc.openingHours || mainHours}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <BookingWidget
                key={business.id}
                business={business}
                preselectedServiceId={selectedServiceId}
                initialRefCode={activeRefCode}
                currentUser={user}
                onBookingCompleted={() => refreshEcosystem()}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. ĐÁNH GIÁ KHÁCH HÀNG */}
      <section className="py-14 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-bold text-white">
              Đánh giá từ khách hàng ({business.reviews?.length || 0})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(business.reviews || []).map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-white/10 bg-black/35 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{rev.reviewerName}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 tabular-nums">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      <span>{rev.rating}/5</span>
                    </span>
                  </div>
                  {rev.serviceName && (
                    <p className="text-xs text-slate-400">Gói: {rev.serviceName}</p>
                  )}
                  <p className="text-sm text-slate-300 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleReviewSubmit} className="pt-5 border-t border-white/10 space-y-3">
              <h3 className="text-sm font-semibold text-white">Gửi đánh giá trải nghiệm</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={reviewForm.reviewerName}
                  onChange={(e) => setReviewForm({ ...reviewForm, reviewerName: e.target.value })}
                  placeholder="Họ và tên của bạn"
                  className="h-10 rounded-xl border border-white/15 bg-black/45 px-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                />
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating: starVal })}
                      className={`inline-flex size-9 items-center justify-center rounded-xl border text-xs font-semibold outline-none ${
                        reviewForm.rating >= starVal
                          ? 'border-[#FF5722] bg-white text-slate-950'
                          : 'border-white/15 bg-black/40 text-slate-400'
                      }`}
                    >
                      {starVal}★
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={2}
                required
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Chia sẻ cảm nhận thực tế sau khi sử dụng dịch vụ..."
                className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
              />

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-emerald-300">{reviewNotice}</span>
                <button
                  type="submit"
                  className="inline-flex min-h-10 items-center justify-center rounded-full bg-white text-slate-950 px-5 py-2 text-sm font-bold hover:bg-slate-200 outline-none"
                >
                  Gửi đánh giá
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
