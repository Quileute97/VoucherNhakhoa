import React from 'react';
import { Clock, Calendar } from 'lucide-react';
import { formatVnd } from './BusinessCard.jsx';

export default function ServiceCard({ service, businessName, onBook }) {
  return (
    <article className="rounded-2xl border border-zinc-200/80 bg-white p-5 flex flex-col justify-between gap-4 transition-colors hover:border-zinc-300">
      <div>
        <div className="flex items-center justify-between gap-2">
          {businessName && (
            <span className="text-xs font-medium text-zinc-500 truncate">
              {businessName}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs text-zinc-500 tabular-nums shrink-0">
            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{service.durationMinutes || 45} phút</span>
          </span>
        </div>

        <h3 className="mt-1.5 text-base font-semibold text-zinc-950 line-clamp-1">
          {service.name}
        </h3>

        {service.description && (
          <p className="mt-1 text-sm text-zinc-600 leading-relaxed line-clamp-2 text-pretty">
            {service.description}
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-base font-bold text-zinc-950 tabular-nums">
            {formatVnd(service.defaultPrice)}
          </span>
          {service.priceUnit && Number(service.defaultPrice) > 0 && (
            <span className="block text-xs text-zinc-500">/{service.priceUnit}</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onBook && onBook(service)}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2 text-sm font-medium text-white whitespace-nowrap outline-none hover:bg-zinc-800 transition-colors shrink-0"
        >
          <Calendar className="size-4 shrink-0" aria-hidden="true" />
          <span>Đặt lịch</span>
        </button>
      </div>
    </article>
  );
}
