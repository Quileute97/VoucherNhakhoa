import React from 'react';
import {
  Stethoscope,
  Activity,
  Mic,
  Music,
  Briefcase,
  Scissors,
  Layers,
  ArrowUpRight,
} from 'lucide-react';

const ICON_MAP = {
  Stethoscope,
  Activity,
  Mic,
  Music,
  Briefcase,
  Scissors,
  Layers,
};

export function CategoryIcon({ iconName, className = 'size-5' }) {
  const IconComp = ICON_MAP[iconName] || Layers;
  return <IconComp className={className} aria-hidden="true" />;
}

export default function CategoryGrid({ categories = [], onSelectCategory }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-5">
      {categories.map((cat) => (
        <article
          key={cat.id}
          onClick={() => onSelectCategory && onSelectCategory(cat)}
          className="cursor-pointer glass-panel rounded-2xl overflow-hidden flex flex-col justify-between transition-all hover:border-white/25 hover:-translate-y-0.5"
        >
          <div>
            <div className="aspect-[16/10] w-full bg-slate-900 overflow-hidden relative">
              <img
                src={cat.coverImageUrl}
                alt={cat.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = '/hhdental/hero-implant.webp';
                }}
              />
            </div>

            <div className="p-5 pb-3">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="size-9 rounded-xl bg-white/10 text-teal-300 border border-white/10 flex items-center justify-center shrink-0">
                  <CategoryIcon iconName={cat.iconName} className="size-4" />
                </div>
                {typeof cat.providerCount === 'number' && cat.providerCount > 0 && (
                  <span className="rounded-full bg-teal-500/15 border border-teal-500/30 px-2.5 py-0.5 text-xs font-semibold text-teal-300 tabular-nums whitespace-nowrap">
                    {cat.providerCount} đối tác
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-white truncate">
                {cat.name}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-slate-400 truncate">
                {cat.nameVi}
              </p>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed line-clamp-2 text-pretty">
                {cat.shortDescription}
              </p>
            </div>
          </div>

          <div className="px-5 pb-5 pt-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onSelectCategory) onSelectCategory(cat);
              }}
              className="inline-flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap outline-none hover:bg-white hover:text-slate-950 transition-colors"
            >
              <span>Mở chuyên trang</span>
              <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
