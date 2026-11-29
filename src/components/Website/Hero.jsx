import React, { useState } from 'react';
import {
  Calendar,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Award
} from 'lucide-react';

const HERO_SLIDES = [
  {
    id: 'implant',
    tabLabel: 'Trồng răng Implant',
    serviceName: 'Trồng Răng Implant Kỹ Thuật Số',
    eyebrow: 'Trụ chính hãng Thụy Sĩ · Mỹ · Hàn Quốc',
    title: 'Phục hồi răng mất bền chắc, ăn nhai tự nhiên trọn đời',
    desc: 'Khảo sát mật độ xương hàm bằng phim CT Cone Beam 3D chuẩn xác từng milimet. Quy trình cấy ghép nhẹ nhàng, hạn chế xâm lấn và cấp thẻ bảo hành điện tử chính hãng.',
    priceNote: 'Trọn gói từ 9.500.000đ / trụ · Bảo hành trọn đời',
    img: '/hhdental/hero-implant.webp',
    ctaText: 'Đặt lịch tư vấn Implant 0đ',
  },
  {
    id: 'porcelain',
    tabLabel: 'Răng sứ thẩm mỹ',
    serviceName: 'Bọc Răng Sứ Thẩm Mỹ Cao Cấp',
    eyebrow: 'Dòng sứ nguyên khối Ceramill · Emax · Lava Plus',
    title: 'Nụ cười sáng trong tự nhiên, ưu tiên bảo tồn răng thật',
    desc: 'Thiết kế dáng răng hài hòa đường cười và khuôn mặt bằng công nghệ CAD/CAM kỹ thuật số. Sứ không kim loại thấu quang tự nhiên, không đen viền nướu.',
    priceNote: 'Niêm yết từ 1.800.000đ / răng · Bảo hành 10–15 năm',
    img: '/hhdental/service-boc-su.webp',
    ctaText: 'Đặt lịch tư vấn Răng sứ',
  },
  {
    id: 'ortho',
    tabLabel: 'Niềng răng 3D',
    serviceName: 'Niềng Răng Invisalign & Mắc Cài',
    eyebrow: 'Máy quét dấu hàm iTero Element 5D',
    title: 'Chỉnh nha chuẩn khớp cắn, xem trước phác đồ dịch chuyển 3D',
    desc: 'Khắc phục răng hô, móm, thưa, khấp khểnh bằng mắc cài tự khóa hoặc khay trong suốt Invisalign. Hợp đồng cam kết lộ trình và hỗ trợ trả góp 0% lãi suất.',
    priceNote: 'Liệu trình từ 18.000.000đ · Trả góp từ 1.000.000đ/tháng',
    img: '/hhdental/service-nieng-rang.webp',
    ctaText: 'Đặt lịch quét răng 3D miễn phí',
  },
];

export default function Hero({ onBookNow }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const slide = HERO_SLIDES[activeIndex];

  return (
    <section className="bg-[#072b28] text-white py-10 sm:py-14 lg:py-20 border-b border-teal-900">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Cột trái: Thông điệp trọng tâm & Hành động chính */}
          <div className="lg:col-span-7 flex flex-col items-start">
            {/* Thanh chuyển chuyên khoa dạng Segmented */}
            <div
              role="tablist"
              aria-label="Chuyên khoa mũi nhọn"
              className="inline-flex max-w-full overflow-x-auto scrollbar-clean gap-1 rounded-xl bg-white/10 p-1 mb-6"
            >
              {HERO_SLIDES.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-8 shrink-0 rounded-lg px-3 text-xs sm:text-sm font-medium whitespace-nowrap outline-none transition-colors ${
                      isSelected
                        ? 'bg-white text-slate-900'
                        : 'text-teal-100 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.tabLabel}
                  </button>
                );
              })}
            </div>

            <p className="text-xs sm:text-sm font-medium text-teal-200 mb-2">
              {slide.eyebrow}
            </p>

            {/* Đúng 1 thẻ h1 trên toàn trang */}
            <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-bold tracking-tight text-white leading-[1.2] text-balance">
              {slide.title}
            </h1>

            <p className="mt-4 text-sm sm:text-base text-teal-100 leading-relaxed max-w-2xl text-pretty">
              {slide.desc}
            </p>

            {/* Dòng giá & bảo hành minh bạch ngay dưới mô tả */}
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-200 tabular-nums">
              <span>{slide.priceNote}</span>
            </div>

            {/* Cụm 2 nút hành động: 1 Primary sáng + 1 Outline phụ */}
            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onBookNow && onBookNow(slide.serviceName)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 whitespace-nowrap outline-none transition-colors"
              >
                <Calendar className="size-4 shrink-0" aria-hidden="true" />
                <span>{slide.ctaText}</span>
              </button>

              <a
                href="tel:0933989918"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 hover:bg-white/15 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap outline-none transition-colors tabular-nums"
              >
                <Phone className="size-4 text-teal-300 shrink-0" aria-hidden="true" />
                <span>Tư vấn: 093 398 9918</span>
              </a>
            </div>

            {/* 3 Cam kết y khoa: 1 cột ở màn vừa/nhỏ -> thẳng 3 cột ở xl để không bao giờ rớt 1 mục lẻ (luật R3) */}
            <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 xl:grid-cols-3 gap-2.5 w-full text-xs sm:text-sm text-teal-100">
              <div className="inline-flex items-center gap-2 whitespace-nowrap">
                <Award className="size-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>Khám &amp; chụp CT 3D 0đ</span>
              </div>
              <div className="inline-flex items-center gap-2 whitespace-nowrap">
                <ShieldCheck className="size-4 text-teal-300 shrink-0" aria-hidden="true" />
                <span>Bác sĩ Chuyên khoa RHM</span>
              </div>
              <div className="inline-flex items-center gap-2 whitespace-nowrap">
                <CheckCircle2 className="size-4 text-teal-300 shrink-0" aria-hidden="true" />
                <span>Bảo hành điện tử 15 năm</span>
              </div>
            </div>
          </div>

          {/* Cột phải: Hình ảnh lâm sàng sạch, không đè nhiều badge chồng chéo */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#0a3834]">
              <div className="aspect-[16/11] w-full bg-[#052220] overflow-hidden">
                <img
                  src={slide.img}
                  alt={slide.serviceName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = '/hhdental/hero-implant.webp';
                  }}
                />
              </div>
              <div className="px-4 py-3.5 bg-[#0a3834] border-t border-white/10 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">Phòng khám Nha Khoa HH Dental</p>
                  <p className="text-teal-200 truncate mt-0.5">251 Vĩnh Viễn, P.4, Quận 10 · GPHĐ 09252/HCM-GPHĐ</p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs font-medium text-emerald-200 whitespace-nowrap">
                  Mở cửa hôm nay
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
