import React, { useState, useEffect } from 'react';
import { Search, Stethoscope, ArrowRight } from 'lucide-react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import { getBusinesses } from '../../services/onehubService.js';
import BusinessCard from './shared/BusinessCard.jsx';
import ServiceCard from './shared/ServiceCard.jsx';

export default function ExplorePage({ initialCategory = 'all', onNavigate }) {
  const { categories, version } = useOneHub();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('businesses'); // 'businesses' | 'services'

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  const filteredBusinesses = getBusinesses({
    categorySlug: selectedCategory,
    search: searchQuery,
  });

  // Flatten services across matching businesses
  const flattenedServices = filteredBusinesses.flatMap((biz) =>
    (biz.services || []).map((srv) => ({
      ...srv,
      businessName: biz.name,
      businessSlug: biz.slug,
    }))
  );

  const activeCategoryObj =
    selectedCategory !== 'all'
      ? categories.find((c) => c.slug === selectedCategory)
      : null;

  return (
    <div className="min-h-[80vh] bg-transparent py-10 sm:py-14" data-version={version}>
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 space-y-8">
        {/* Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Toàn Mỹ Group Discovery
            </span>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white">
              {activeCategoryObj
                ? `${activeCategoryObj.name} · ${activeCategoryObj.nameVi}`
                : 'Khám phá dịch vụ & Đối tác trên Toàn Mỹ Group'}
            </h1>
            <p className="mt-2 text-sm text-slate-300 text-pretty">
              {activeCategoryObj
                ? activeCategoryObj.shortDescription
                : 'Chọn lĩnh vực nhu cầu, đối chiếu bảng giá công khai và đặt lịch trực tiếp chỉ với một điểm chạm.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-80">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm dịch vụ, cơ sở, khu vực..."
                className="w-full h-11 md:h-10 rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl pl-4 pr-10 text-base md:text-sm text-slate-100 placeholder:text-slate-400 outline-none transition-colors focus:border-[#FF5722]"
              />
              <Search
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400"
                aria-hidden="true"
              />
            </div>

            <div
              role="tablist"
              aria-label="Kiểu hiển thị"
              className="inline-flex rounded-xl bg-white/10 p-1 shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'businesses'}
                onClick={() => setViewMode('businesses')}
                className={`h-8 rounded-lg px-3.5 text-xs font-medium whitespace-nowrap outline-none transition-colors ${
                  viewMode === 'businesses'
                    ? 'bg-[#0F172A]/75 backdrop-blur-xl text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Cơ sở ({filteredBusinesses.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'services'}
                onClick={() => setViewMode('services')}
                className={`h-8 rounded-lg px-3.5 text-xs font-medium whitespace-nowrap outline-none transition-colors ${
                  viewMode === 'services'
                    ? 'bg-[#0F172A]/75 backdrop-blur-xl text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Dịch vụ ({flattenedServices.length})
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-clean py-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap outline-none transition-colors ${
              selectedCategory === 'all'
                ? 'bg-white text-slate-950 font-semibold'
                : 'bg-[#0F172A]/75 backdrop-blur-xl border border-white/15 text-slate-300 hover:bg-white/10'
            }`}
          >
            Tất cả danh mục
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap outline-none transition-colors ${
                  active
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'bg-[#0F172A]/75 backdrop-blur-xl border border-white/15 text-slate-300 hover:bg-white/10'
                }`}
              >
                <span>{cat.name}</span>
                <span className={`text-xs tabular-nums ${active ? 'text-zinc-300' : 'text-slate-400'}`}>
                  {cat.providerCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* Subcategory Chips & Dental Care Flagship Banner */}
        {activeCategoryObj?.subcategories?.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400 mr-1">Chuyên mục con:</span>
            {activeCategoryObj.subcategories.map((sub) => (
              <span
                key={sub}
                className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-300"
              >
                {sub}
              </span>
            ))}
          </div>
        )}

        {activeCategoryObj && (
          <div className="rounded-2xl border border-white/15 bg-white text-slate-950 font-semibold p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Stethoscope className="size-4" aria-hidden="true" />
                <span>Chuyên trang riêng · Toàn Mỹ Group {activeCategoryObj.name}</span>
              </div>
              <h2 className="text-lg font-bold text-white">
                Mở chuyên trang {activeCategoryObj.name} ({activeCategoryObj.nameVi})
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300">
                Xem đầy đủ bảng giá, quy trình trải nghiệm và đặt lịch trực tiếp ngay bên trong chuyên trang.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('category-vertical', { category: activeCategoryObj.slug })}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#0F172A]/75 backdrop-blur-xl px-4 py-2 text-sm font-semibold text-white whitespace-nowrap outline-none hover:bg-white/10 transition-colors"
              >
                <span>Mở chuyên trang {activeCategoryObj.name}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Listing Grid */}
        {viewMode === 'businesses' ? (
          filteredBusinesses.length === 0 ? (
            <div className="rounded-2xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl p-10 text-center text-sm text-slate-400">
              Không tìm thấy cơ sở phù hợp với bộ lọc hiện tại.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredBusinesses.map((biz) => (
                <BusinessCard
                  key={biz.id}
                  business={biz}
                  onViewBusiness={(b) => onNavigate('business-profile', { slug: b.slug })}
                  onBookBusiness={(b) =>
                    b.slug === 'hh-dental'
                      ? onNavigate('booking')
                      : onNavigate('business-profile', { slug: b.slug })
                  }
                />
              ))}
            </div>
          )
        ) : flattenedServices.length === 0 ? (
          <div className="rounded-2xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl p-10 text-center text-sm text-slate-400">
            Không tìm thấy dịch vụ nào khớp từ khoá.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {flattenedServices.map((srv) => (
              <ServiceCard
                key={srv.id}
                service={srv}
                businessName={srv.businessName}
                onBook={() =>
                  srv.businessSlug === 'hh-dental'
                    ? onNavigate('booking', { service: srv.name })
                    : onNavigate('business-profile', {
                        slug: srv.businessSlug,
                        serviceId: srv.id,
                      })
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
