import React, { useState } from 'react';
import {
  ArrowLeft,
  Star,
  MapPin,
  Phone,
  ShieldCheck,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import { getBusinessBySlugOrId, addBusinessReview } from '../../services/onehubService.js';
import ServiceCard from './shared/ServiceCard.jsx';
import BookingWidget from './shared/BookingWidget.jsx';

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
        <h1 className="text-xl font-bold text-zinc-950">Không tìm thấy hồ sơ doanh nghiệp</h1>
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2 text-sm font-medium text-white"
        >
          Quay lại Khám phá dịch vụ
        </button>
      </div>
    );
  }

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
    <div className="bg-zinc-50/70 py-8 sm:py-12" data-version={version}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        {/* Top Back Navigation */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50 outline-none transition-colors"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Tất cả cơ sở</span>
          </button>

          {business.slug === 'hh-dental' && (
            <button
              type="button"
              onClick={() => onNavigate('dental-vertical')}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-teal-800 hover:bg-zinc-50 outline-none transition-colors"
            >
              <span>Xem giao diện Chuyên khoa HH Dental</span>
              <ExternalLink className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Columns: Cover, Info, Services, Locations, Reviews */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            <section className="rounded-3xl border border-zinc-200/80 bg-white overflow-hidden">
              <div className="aspect-[21/9] w-full bg-zinc-100 overflow-hidden">
                <img
                  src={business.coverImageUrl || '/hhdental/hero-implant.webp'}
                  alt={business.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {(business.categories || []).map((c) => (
                    <span
                      key={c.id}
                      className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800"
                    >
                      {c.name}
                    </span>
                  ))}

                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 tabular-nums">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                    <span>{business.ratingAvg}</span>
                    <span>({business.reviewCount} đánh giá)</span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-zinc-950">
                    {business.name}
                  </h1>
                  {business.isVerified && (
                    <ShieldCheck className="size-5 text-zinc-900 shrink-0" aria-label="Đã xác thực" />
                  )}
                </div>

                <p className="text-sm sm:text-base text-zinc-600 leading-relaxed text-pretty">
                  {business.description}
                </p>

                <div className="pt-4 border-t border-zinc-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-zinc-700">
                  <div className="flex items-start gap-2">
                    <MapPin className="size-4 text-zinc-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{business.address}</span>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums">
                    <Phone className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                    <span>{business.phone}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Service Catalog */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-zinc-950">
                  Danh mục dịch vụ &amp; Bảng giá ({business.services?.length || 0})
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(business.services || []).map((srv) => (
                  <ServiceCard
                    key={srv.id}
                    service={srv}
                    onBook={(selected) => {
                      if (business.slug === 'hh-dental') {
                        onNavigate('booking', { service: selected.name });
                      } else {
                        setSelectedServiceId(selected.id);
                        window.scrollTo({ top: 140, behavior: 'smooth' });
                      }
                    }}
                  />
                ))}
              </div>
            </section>

            {/* Locations */}
            {business.locations?.length > 0 && (
              <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 space-y-4">
                <h2 className="text-lg font-bold text-zinc-950">Chi nhánh hoạt động</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {business.locations.map((loc) => (
                    <div
                      key={loc.id}
                      className="rounded-xl border border-zinc-100 bg-zinc-50 p-4 space-y-1.5 text-sm"
                    >
                      <p className="font-semibold text-zinc-950">{loc.name}</p>
                      <p className="text-xs text-zinc-600">{loc.address}, {loc.city}</p>
                      <p className="flex items-center gap-1.5 text-xs text-zinc-500 tabular-nums">
                        <Clock className="size-3.5" aria-hidden="true" />
                        <span>{loc.openingHours}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Reviews & Ratings */}
            <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 space-y-5">
              <h2 className="text-lg font-bold text-zinc-950">
                Đánh giá từ khách hàng ({business.reviews?.length || 0})
              </h2>

              <div className="space-y-3">
                {(business.reviews || []).map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-zinc-950">{rev.reviewerName}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 tabular-nums">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                        <span>{rev.rating}/5</span>
                      </span>
                    </div>
                    {rev.serviceName && (
                      <p className="text-xs text-zinc-500">Dịch vụ: {rev.serviceName}</p>
                    )}
                    <p className="text-sm text-zinc-700 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-zinc-100 space-y-3">
                <h3 className="text-sm font-semibold text-zinc-950">Gửi đánh giá trải nghiệm</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={reviewForm.reviewerName}
                    onChange={(e) => setReviewForm({ ...reviewForm, reviewerName: e.target.value })}
                    placeholder="Họ và tên của bạn"
                    className="h-10 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-900"
                  />
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setReviewForm({ ...reviewForm, rating: starVal })}
                        className={`inline-flex size-9 items-center justify-center rounded-xl border text-xs font-semibold outline-none ${
                          reviewForm.rating >= starVal
                            ? 'border-zinc-900 bg-zinc-950 text-white'
                            : 'border-zinc-200 bg-white text-zinc-500'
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
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-900"
                />

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-emerald-700">{reviewNotice}</span>
                  <button
                    type="submit"
                    className="inline-flex min-h-10 items-center justify-center rounded-xl bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 outline-none"
                  >
                    Gửi đánh giá
                  </button>
                </div>
              </form>
            </section>
          </div>

          {/* Right 5/4 Columns: Sticky BookingWidget */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
            <BookingWidget
              business={business}
              preselectedServiceId={selectedServiceId}
              initialRefCode={activeRefCode}
              currentUser={user}
              onBookingCompleted={() => refreshEcosystem()}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
