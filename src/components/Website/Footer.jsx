import React from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Sparkles,
  Calendar,
  Users,
  ChevronRight
} from 'lucide-react';

const FOOTER_SERVICES = [
  'Trồng răng Implant 3D',
  'Bọc răng sứ Ceramill',
  'Niềng răng Invisalign',
  'Dán sứ Veneer Emax',
  'Tẩy trắng Laser lạnh',
  'Trám răng Composite',
  'Cạo vôi răng siêu âm',
];

export default function Footer({ onNavigate }) {
  return (
    <footer id="lien-he" className="bg-[#0b1519] text-slate-200 border-t border-slate-800">
      {/* Dải liên hệ nhanh đầu Footer */}
      <div className="bg-[#072b28] border-b border-teal-900/80 py-8 sm:py-10 px-4 sm:px-6 lg:px-10 2xl:px-16">
        <div className="max-w-[1720px] mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Hỗ trợ đặt lịch &amp; Tư vấn 24/7
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-white text-balance">
              Cần bác sĩ tư vấn Răng sứ, Implant hay Niềng răng?
            </h2>
            <p className="mt-1.5 text-sm text-teal-100 leading-relaxed text-pretty">
              Đặt lịch hẹn trước để được ưu tiên tiếp đón ngay, miễn phí khám tổng quát và chụp phim CT Cone Beam 3D.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 whitespace-nowrap outline-none transition-colors"
            >
              <Calendar className="size-4 shrink-0" aria-hidden="true" />
              <span>Đặt lịch khám 0đ</span>
            </button>

            <a
              href="tel:0933989918"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 hover:bg-white/15 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap outline-none transition-colors tabular-nums"
            >
              <Phone className="size-4 text-teal-300 shrink-0" aria-hidden="true" />
              <span>Hotline: 093 398 9918</span>
            </a>
          </div>
        </div>
      </div>

      {/* Nội dung Footer chính */}
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Cột 1: Thông tin phòng khám & Pháp lý (5 cột) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/hhdental/logo.webp"
                alt="HH Dental"
                className="h-10 w-auto object-contain brightness-0 invert"
                onError={(e) => {
                  e.target.src = '/logo.png';
                }}
              />
              <div>
                <p className="font-bold text-base text-white">Nha Khoa HH Dental</p>
                <p className="text-xs text-teal-300">Phòng Khám Chuyên Khoa Răng Hàm Mặt</p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed text-pretty">
              Đơn vị nha khoa thẩm mỹ và điều trị chuyên sâu tại Quận 10, TP.HCM với hệ thống chẩn đoán CT Cone Beam 3D, máy quét iTero Element 5D và quy trình vô trùng chuẩn Sở Y Tế.
            </p>

            <ul className="pt-1 space-y-2 text-xs sm:text-sm text-slate-200">
              <li className="flex items-start gap-2.5">
                <MapPin className="size-4 text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-white">Địa chỉ:</strong> 251 Vĩnh Viễn, P.4, Quận 10, TP.HCM
                </span>
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Phone className="size-4 text-teal-400 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-white">Hotline:</strong>{' '}
                  <a
                    href="tel:0933989918"
                    className="relative inline-flex items-center hover:text-teal-300 hover:underline outline-none before:absolute before:-inset-y-2 before:inset-x-0"
                  >
                    093 398 9918
                  </a>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 text-teal-400 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">
                  <strong className="font-semibold text-white">Email:</strong> nhakhoahhdental@gmail.com
                </span>
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Clock className="size-4 text-teal-400 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-white">Giờ mở cửa:</strong> T2 – T7: 08:30 – 19:30 · CN: 08:30 – 17:00
                </span>
              </li>
            </ul>

            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-slate-300">
              <span className="block font-semibold text-teal-300 mb-0.5">Giấy phép hoạt động khám chữa bệnh:</span>
              <span>Số <span className="font-mono">09252/HCM-GPHĐ</span> do Sở Y Tế TP. Hồ Chí Minh cấp.</span>
            </div>
          </div>

          {/* Cột 2: Dịch vụ điều trị (3 cột, vùng bấm >= 36px và không bẻ dòng) */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider pb-2 border-b border-white/10">
              Dịch vụ điều trị
            </h3>
            <ul className="flex flex-col gap-1 text-sm text-slate-300">
              {FOOTER_SERVICES.map((srv) => (
                <li key={srv}>
                  <a
                    href="#dich-vu"
                    className="flex min-h-9 items-center gap-2 rounded-lg px-2 -mx-2 py-1.5 hover:bg-white/[0.06] hover:text-teal-300 whitespace-nowrap outline-none transition-colors"
                  >
                    <ChevronRight className="size-3.5 text-teal-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">{srv}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột 3: Khu vực kín đáo duy nhất cho CTV & Quản trị nội bộ (4 cột) */}
          <div className="lg:col-span-4 space-y-3.5">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider pb-2 border-b border-white/10">
              Dành cho Đối tác &amp; Nội bộ
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed text-pretty">
              Lối vào nội bộ dành riêng cho Cộng tác viên (CTV) và bộ phận Lễ tân quản trị lịch hẹn của HH Dental.
            </p>

            <div className="space-y-2.5">
              {/* Nút Tạo Voucher CTV kín đáo duy nhất ở chân trang */}
              <button
                type="button"
                onClick={() => onNavigate('generator')}
                className="w-full p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.09] border border-white/15 text-slate-200 flex items-center justify-between gap-3 text-xs outline-none transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-9 rounded-lg bg-[#050a0d] text-amber-300 border border-white/10 flex items-center justify-center shrink-0">
                    <Sparkles className="size-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-semibold text-white truncate">
                      Tạo Voucher dành cho CTV
                    </span>
                    <span className="block text-xs text-slate-400 truncate">
                      Tạo thẻ ưu đãi &amp; mã QR đặt lịch cá nhân hóa
                    </span>
                  </div>
                </div>
                <ChevronRight className="size-4 text-slate-400 shrink-0" aria-hidden="true" />
              </button>

              {/* Hệ thống CRM HH Dental Production */}
              <a
                href="https://hh-dental-crm.drminhdat-work.workers.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.12] border border-white/15 text-slate-200 flex items-center justify-between gap-3 text-xs outline-none transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-9 rounded-lg bg-[#050a0d] text-teal-300 border border-white/10 flex items-center justify-center shrink-0">
                    <Users className="size-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <span className="flex items-center gap-1.5 font-semibold text-white">
                      <span className="truncate">Hệ thống CRM HH Dental</span>
                      <span className="rounded bg-teal-500/20 px-1.5 py-0.5 text-xs font-mono text-teal-200 shrink-0 leading-none">
                        LIVE
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-400 truncate">
                      hh-dental-crm.drminhdat-work.workers.dev
                    </span>
                  </div>
                </div>
                <ChevronRight className="size-4 text-slate-400 shrink-0" aria-hidden="true" />
              </a>

              {/* Quầy Lễ Tân nội bộ */}
              <button
                type="button"
                onClick={() => onNavigate('reception')}
                className="w-full p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.09] border border-white/15 text-slate-200 flex items-center justify-between gap-3 text-xs outline-none transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-9 rounded-lg bg-[#050a0d] text-slate-300 border border-white/10 flex items-center justify-center shrink-0">
                    <Clock className="size-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-semibold text-white truncate">
                      Quầy Lễ Tân (Danh sách chờ khám)
                    </span>
                    <span className="block text-xs text-slate-400 truncate">
                      Tiếp nhận khách hẹn trực tiếp trên web
                    </span>
                  </div>
                </div>
                <ChevronRight className="size-4 text-slate-400 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Bản quyền chân trang */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Nha Khoa HH Dental (hhdental.vn). Bảo lưu mọi quyền.</p>
          <p>251 Vĩnh Viễn, P.4, Quận 10, TP. Hồ Chí Minh</p>
        </div>
      </div>
    </footer>
  );
}
