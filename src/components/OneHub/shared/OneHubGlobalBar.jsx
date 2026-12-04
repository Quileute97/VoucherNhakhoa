import React from 'react';
import { Home, Compass } from 'lucide-react';
import { useOneHub } from '../../../context/OneHubContext.jsx';
import OneHubLogo from './OneHubLogo.jsx';

/**
 * Thanh điều hướng chung toàn hệ sinh thái Toàn Mỹ Group
 * Hiển thị trên mọi chuyên trang ngành (/nha-khoa, /weight-control, /studio, /live-music, /business-training)
 * và các trang tác nghiệp (/dat-lich, /tao-voucher, /le-tan) để quay về Trang chủ Toàn Mỹ Group chỉ bằng 1 chạm.
 */
export default function OneHubGlobalBar({
  activeCategorySlug = '',
  activeRoute = '',
  onNavigate,
}) {
  const { categories } = useOneHub();

  return (
    <div className="relative z-50 w-full bg-[#06090F]/95 backdrop-blur-xl text-white text-xs border-b border-white/10">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 min-h-11 py-1.5 flex items-center justify-between gap-3">
        {/* Nút thương hiệu & Quay về Trang chủ Toàn Mỹ Group */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1 font-semibold text-white whitespace-nowrap outline-none transition-colors shrink-0"
        >
          <OneHubLogo variant="light" size={18} />
          <span className="font-extrabold tracking-tight">Toàn Mỹ Group</span>
          <span className="text-white/40 hidden sm:inline" aria-hidden="true">·</span>
          <span className="hidden sm:inline-flex items-center gap-1 text-slate-200 font-medium">
            <Home className="size-3 shrink-0" aria-hidden="true" />
            <span>Trang chủ</span>
          </span>
        </button>

        {/* Thanh chuyển nhanh 5 chuyên ngành */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-clean">
          {categories.map((cat) => {
            const isCurrent = activeCategorySlug === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate('category-vertical', { category: cat.slug })}
                className={`inline-flex h-7 shrink-0 items-center rounded-full px-3 text-xs font-semibold whitespace-nowrap outline-none transition-colors ${
                  isCurrent
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'bg-white/[0.06] text-slate-300 hover:bg-white/15 hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className={`hidden xl:inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-3 text-xs font-medium whitespace-nowrap outline-none transition-colors ${
              activeRoute === 'explore'
                ? 'bg-[#FF5722] text-white'
                : 'border border-white/15 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Compass className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Khám phá</span>
          </button>
        </div>
      </div>
    </div>
  );
}
