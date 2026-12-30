import React from 'react';
import { Star, MapPin, ShieldCheck, Calendar, ArrowUpRight } from 'lucide-react';
import { normalizeEmbedImageUrl, handleEmbedImageError } from '../../../utils/imageUrl.js';

export function formatVnd(amount) {
  const num = Number(amount || 0);
  if (num === 0) return 'Miễn phí (0đ)';
  return `${num.toLocaleString('vi-VN')}đ`;
}

export default function BusinessCard({ business, onViewBusiness, onBookBusiness }) {
  const topServices = (business.services || []).slice(0, 2);
  const categoryBadges = (business.categories || []).slice(0, 2);

  return (
    <article className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between transition-colors hover:border-white/25">
      <div>
        <div className="aspect-[16/9] w-full bg-slate-900 overflow-hidden">
          <img
            src={normalizeEmbedImageUrl(business.coverImageUrl, 1000) || '/hhdental/hero-implant.webp'}
            alt={business.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            onError={(e) => handleEmbedImageError(e, business.coverImageUrl)}
          />
        </div>

        <div className="p-5 pb-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 min-w-0">
              {categoryBadges.map((c) => (
                <span
                  key={c.id}
                  className="rounded-full bg-white/10 border border-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-200 truncate"
                >
                  {c.name}
                </span>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 text-xs font-semibold text-white shrink-0 tabular-nums">
              <Star className="size-3.5 fill-amber-400 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{business.ratingAvg}</span>
              <span className="text-slate-400">({business.reviewCount})</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <h3 className="text-base font-bold text-white truncate">
              {business.name}
            </h3>
            {business.isVerified && (
              <ShieldCheck
                className="size-4 text-teal-400 shrink-0"
                aria-label="Đối tác đã xác thực"
              />
            )}
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 truncate">
            <MapPin className="size-3.5 shrink-0 text-teal-400" aria-hidden="true" />
            <span className="truncate">{business.address}</span>
          </p>

          {topServices.length > 0 && (
            <div className="mt-3 pt-3 border-t border-white/10 space-y-1.5">
              {topServices.map((srv) => (
                <div
                  key={srv.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-slate-300 truncate">{srv.name}</span>
                  <span className="font-semibold text-teal-300 tabular-nums shrink-0">
                    {formatVnd(srv.defaultPrice)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 pb-5 pt-2 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onViewBusiness && onViewBusiness(business)}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-white whitespace-nowrap outline-none hover:bg-white/15 transition-colors"
        >
          <span>Chi tiết</span>
          <ArrowUpRight className="size-4 text-slate-400 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onBookBusiness && onBookBusiness(business)}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-bold text-slate-950 whitespace-nowrap outline-none hover:bg-slate-200 transition-colors"
        >
          <Calendar className="size-4 shrink-0" aria-hidden="true" />
          <span>Đặt lịch</span>
        </button>
      </div>
    </article>
  );
}
