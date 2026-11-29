import React from 'react';
import {
  Stethoscope,
  Activity,
  Mic,
  Music,
  Briefcase,
  Layers,
  ArrowUpRight,
} from 'lucide-react';

const ICON_MAP = {
  Stethoscope,
  Activity,
  Mic,
  Music,
  Briefcase,
  Layers,
};

export function CategoryIcon({ iconName, className = 'size-5' }) {
  const IconComp = ICON_MAP[iconName] || Layers;
  return <IconComp className={className} aria-hidden="true" />;
}

export default function CategoryGrid({ categories = [], onSelectCategory }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
      {categories.map((cat) => (
        <article
          key={cat.id}
          onClick={() => onSelectCategory && onSelectCategory(cat)}
          className="cursor-pointer rounded-2xl border border-zinc-200/80 bg-white overflow-hidden flex flex-col justify-between transition-colors hover:border-zinc-400"
        >
          <div>
            <div className="aspect-[16/10] w-full bg-zinc-100 overflow-hidden relative">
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
                <div className="size-9 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center shrink-0">
                  <CategoryIcon iconName={cat.iconName} className="size-4" />
                </div>
                {typeof cat.providerCount === 'number' && cat.providerCount > 0 && (
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 tabular-nums whitespace-nowrap">
                    {cat.providerCount} đối tác
                  </span>
                )}
              </div>

              <h3 className="text-base font-semibold text-zinc-950 truncate">
                {cat.name}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-zinc-500 truncate">
                {cat.nameVi}
              </p>
              <p className="mt-2 text-sm text-zinc-600 leading-relaxed line-clamp-2 text-pretty">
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
              className="inline-flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 whitespace-nowrap outline-none hover:bg-zinc-50 transition-colors"
            >
              <span>Mở chuyên trang</span>
              <ArrowUpRight className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
