import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Calendar,
  Phone,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const CATEGORIES = [
  { id: 'all', name: 'Tất cả dịch vụ' },
  { id: 'implant', name: 'Trồng răng Implant' },
  { id: 'porcelain', name: 'Răng sứ & Veneer' },
  { id: 'orthodontics', name: 'Niềng răng chỉnh nha' },
  { id: 'general', name: 'Nha khoa tổng quát' },
];

const SERVICE_LIST = [
  {
    id: 'implant',
    category: 'implant',
    title: 'Trồng Răng Implant Kỹ Thuật Số',
    price: 'Từ 9.500.000đ / trụ',
    meta: 'Trụ Thụy Sĩ, Hàn Quốc · Bảo hành trọn đời',
    image: '/hhdental/hero-implant.webp',
  },
  {
    id: 'boc-su',
    category: 'porcelain',
    title: 'Bọc Răng Sứ Thẩm Mỹ Cao Cấp',
    price: 'Từ 1.800.000đ / răng',
    meta: 'Sứ Ceramill, Emax · Bảo hành 10–15 năm',
    image: '/hhdental/service-boc-su.webp',
  },
  {
    id: 'nieng-rang',
    category: 'orthodontics',
    title: 'Niềng Răng Invisalign & Mắc Cài',
    price: 'Từ 18.000.000đ / ca',
    meta: 'Quét hàm iTero 5D · Trả góp 0% lãi suất',
    image: '/hhdental/service-nieng-rang.webp',
  },
  {
    id: 'veneer',
    category: 'porcelain',
    title: 'Dán Sứ Veneer Siêu Mỏng',
    price: 'Từ 4.500.000đ / răng',
    meta: 'Mỏng 0.2–0.5mm · Bảo tồn tối đa răng gốc',
    image: '/hhdental/service-veneer.webp',
  },
  {
    id: 'tay-trang',
    category: 'general',
    title: 'Tẩy Trắng Răng Laser Whitening',
    price: 'Từ 990.000đ / liệu trình',
    meta: '45 phút bật tông · Tặng kèm cạo vôi răng',
    image: '/hhdental/service-tay-trang.webp',
  },
  {
    id: 'chua-tuy',
    category: 'general',
    title: 'Chữa Tủy Răng Công Nghệ Vi Phẫu',
    price: 'Từ 800.000đ / răng',
    meta: 'Định vị chóp điện tử · Chụp X-Quang 0đ',
    image: '/hhdental/service-chua-tuy.webp',
  },
  {
    id: 'tram-rang',
    category: 'general',
    title: 'Trám Răng Thẩm Mỹ Composite',
    price: 'Từ 200.000đ / răng',
    meta: '15–20 phút hoàn tất · Đồng màu men răng',
    image: '/hhdental/service-tram-rang.webp',
  },
  {
    id: 'cao-voi',
    category: 'general',
    title: 'Cạo Vôi Răng Siêu Âm Piezotome',
    price: 'Từ 150.000đ / lần',
    meta: 'Êm ái không ê buốt · Kèm đánh bóng men',
    image: '/hhdental/service-cao-voi.webp',
  },
];

export default function Services({ onBookService }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const scrollerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollFlags = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    updateScrollFlags();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollFlags, { passive: true });
    const ro = new ResizeObserver(updateScrollFlags);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', updateScrollFlags);
      ro.disconnect();
    };
  }, [updateScrollFlags]);

  const scrollChipRow = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: 'smooth' });
  };

  const filteredServices =
    activeCategory === 'all'
      ? SERVICE_LIST
      : SERVICE_LIST.filter((s) => s.category === activeCategory);

  const maskStyle =
    canScrollLeft && canScrollRight
      ? {
          maskImage:
            'linear-gradient(to right, transparent, black 32px, black calc(100% - 32px), transparent)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent, black 32px, black calc(100% - 32px), transparent)',
        }
      : canScrollLeft
      ? {
          maskImage: 'linear-gradient(to right, transparent, black 32px)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 32px)',
        }
      : canScrollRight
      ? {
          maskImage: 'linear-gradient(to right, black calc(100% - 32px), transparent)',
          WebkitMaskImage: 'linear-gradient(to right, black calc(100% - 32px), transparent)',
        }
      : undefined;

  return (
    <section id="dich-vu" className="py-14 sm:py-20 bg-background">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
        {/* Tiêu đề khu vực */}
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Bảng giá niêm yết công khai
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-foreground text-balance">
            Dịch vụ điều trị &amp; Chi phí tham khảo
          </h2>
          <p className="mt-2 text-sm sm:text-base text-muted leading-relaxed text-pretty">
            Bác sĩ khám tổng quát, chụp phim CT Cone Beam 3D miễn phí và báo chi phí trọn gói trước khi thực hiện, cam kết không phát sinh phụ phí ngoài phác đồ.
          </p>
        </div>

        {/* Hàng chip lọc danh mục chuẩn R6 + R10 */}
        <div className="mt-6 relative min-w-0">
          <div
            ref={scrollerRef}
            role="radiogroup"
            aria-label="Lọc nhóm dịch vụ"
            style={maskStyle}
            className="scrollbar-clean overflow-x-auto py-1"
          >
            <div className="flex items-center gap-2 pr-4">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap outline-none transition-colors ${
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary/70 text-foreground/80 hover:bg-secondary hover:text-foreground'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          {canScrollLeft && (
            <div className="pointer-events-none absolute inset-y-0 left-0 hidden sm:flex items-center">
              <button
                type="button"
                aria-label="Cuộn danh mục sang trái"
                onClick={() => scrollChipRow(-1)}
                className="pointer-events-auto inline-flex size-8 items-center justify-center rounded-full border border-border-strong bg-surface text-foreground outline-none hover:bg-button-hover"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {canScrollRight && (
            <div className="pointer-events-none absolute inset-y-0 right-0 hidden sm:flex items-center">
              <button
                type="button"
                aria-label="Cuộn danh mục sang phải"
                onClick={() => scrollChipRow(1)}
                className="pointer-events-auto inline-flex size-8 items-center justify-center rounded-full border border-border-strong bg-surface text-foreground outline-none hover:bg-button-hover"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Lưới Card Dịch vụ chuẩn N12 (gọn 4 dòng, đồng bậc chữ, không vỡ ở 1024px) */}
        <div
          className={`mt-8 grid grid-cols-1 gap-5 ${
            filteredServices.length % 2 === 1
              ? 'lg:grid-cols-3'
              : 'md:grid-cols-2 xl:grid-cols-4'
          }`}
        >
          {filteredServices.map((service) => (
            <article
              key={service.id}
              className="rounded-2xl border border-border bg-surface overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] w-full bg-secondary overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = '/hhdental/hero-implant.webp';
                    }}
                  />
                </div>

                <div className="p-5 pb-3">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-base font-semibold text-foreground truncate">
                      {service.title}
                    </h3>
                    <p className="text-base font-bold text-primary tabular-nums">
                      {service.price}
                    </p>
                  </div>

                  <p className="mt-2.5 text-sm text-muted truncate">
                    {service.meta}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2">
                <button
                  type="button"
                  onClick={() => onBookService && onBookService(service.title)}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground whitespace-nowrap outline-none hover:bg-button-hover transition-colors"
                >
                  <Calendar className="size-4 text-primary shrink-0" aria-hidden="true" />
                  <span>Đặt lịch dịch vụ này</span>
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Khối kêu gọi tư vấn tổng quát cuối mục Dịch vụ */}
        <div className="mt-10 rounded-2xl border border-border bg-surface p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <h3 className="text-lg sm:text-xl font-bold text-foreground text-balance">
              Chưa chắc tình trạng răng phù hợp phương pháp nào?
            </h3>
            <p className="mt-1.5 text-sm text-muted leading-relaxed text-pretty">
              Đặt lịch khám tổng quát và chụp phim CT Cone Beam 3D hoàn toàn miễn phí (0đ). Bác sĩ Chuyên khoa Răng Hàm Mặt trực tiếp đọc phim và lập phác đồ chi tiết.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onBookService && onBookService('Khám tổng quát & Chụp X-Quang 0đ')}
              className="inline-flex min-h-11 sm:min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground whitespace-nowrap outline-none hover:bg-primary-hover transition-colors"
            >
              <Calendar className="size-4 shrink-0" aria-hidden="true" />
              <span>Đặt lịch khám 0đ ngay</span>
            </button>
            <a
              href="tel:0933989918"
              className="inline-flex min-h-11 sm:min-h-10 items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-foreground whitespace-nowrap outline-none hover:bg-button-hover transition-colors tabular-nums"
            >
              <Phone className="size-4 text-primary shrink-0" aria-hidden="true" />
              <span>093 398 9918</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
