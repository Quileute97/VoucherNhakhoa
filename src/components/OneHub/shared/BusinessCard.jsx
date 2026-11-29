import React from 'react';
import { Star, MapPin, ShieldCheck, Calendar, ArrowUpRight } from 'lucide-react';

export function formatVnd(amount) {
  const num = Number(amount || 0);
  if (num === 0) return 'Miễn phí (0đ)';
  return `${num.toLocaleString('vi-VN')}đ`;
}

export default function BusinessCard({ business, onViewBusiness, onBookBusiness }) {
  const topServices = (business.services || []).slice(0, 2);
  const categoryBadges = (business.categories || []).slice(0, 2);

  return (
    <article className="rounded-2xl border border-zinc-200/80 bg-white overflow-hidden flex flex-col justify-between transition-colors hover:border-zinc-300">
      <div>
        <div className="aspect-[16/9] w-full bg-zinc-100 overflow-hidden">
          <img
            src={business.coverImageUrl || '/hhdental/hero-implant.webp'}
            alt={business.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = '/hhdental/hero-implant.webp';
            }}
          />
        </div>

        <div className="p-5 pb-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 min-w-0">
              {categoryBadges.map((c) => (
                <span
                  key={c.id}
                  className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700 truncate"
                >
                  {c.name}
                </span>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 text-xs font-medium text-zinc-900 shrink-0 tabular-nums">
              <Star className="size-3.5 fill-amber-400 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{business.ratingAvg}</span>
              <span className="text-zinc-400">({business.reviewCount})</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <h3 className="text-base font-semibold text-zinc-950 truncate">
              {business.name}
            </h3>
            {business.isVerified && (
              <ShieldCheck
                className="size-4 text-zinc-900 shrink-0"
                aria-label="Đối tác đã xác thực"
              />
            )}
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500 truncate">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{business.address}</span>
          </p>

          {topServices.length > 0 && (
            <div className="mt-3 pt-3 border-t border-zinc-100 space-y-1.5">
              {topServices.map((srv) => (
                <div
                  key={srv.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-zinc-600 truncate">{srv.name}</span>
                  <span className="font-semibold text-zinc-900 tabular-nums shrink-0">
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
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-900 whitespace-nowrap outline-none hover:bg-zinc-50 transition-colors"
        >
          <span>Chi tiết</span>
          <ArrowUpRight className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onBookBusiness && onBookBusiness(business)}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-3 py-2 text-sm font-medium text-white whitespace-nowrap outline-none hover:bg-zinc-800 transition-colors"
        >
          <Calendar className="size-4 shrink-0" aria-hidden="true" />
          <span>Đặt lịch</span>
        </button>
      </div>
    </article>
  );
}
