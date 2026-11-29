import React from 'react';
import { Clock, Calendar } from 'lucide-react';
import { formatVnd } from './BusinessCard.jsx';

export default function ServiceCard({ service, businessName, onBook }) {
  return (
    <article className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors hover:border-white/25">
      <div>
        <div className="flex items-center justify-between gap-2">
          {businessName && (
            <span className="text-xs font-medium text-teal-300 truncate">
              {businessName}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs text-slate-400 tabular-nums shrink-0">
            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{service.durationMinutes || 45} phút</span>
          </span>
        </div>

        <h3 className="mt-1.5 text-base font-bold text-white line-clamp-1">
          {service.name}
        </h3>

        {service.description && (
          <p className="mt-1 text-sm text-slate-400 leading-relaxed line-clamp-2 text-pretty">
            {service.description}
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-base font-bold text-white tabular-nums">
            {formatVnd(service.defaultPrice)}
          </span>
          {service.priceUnit && Number(service.defaultPrice) > 0 && (
            <span className="block text-xs text-slate-400">/{service.priceUnit}</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onBook && onBook(service)}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-950 whitespace-nowrap outline-none hover:bg-slate-200 transition-colors shrink-0"
        >
          <Calendar className="size-4 shrink-0" aria-hidden="true" />
          <span>Đặt lịch</span>
        </button>
      </div>
    </article>
  );
}
