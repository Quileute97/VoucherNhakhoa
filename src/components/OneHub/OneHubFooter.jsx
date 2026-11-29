import React from 'react';
import { useOneHub } from '../../context/OneHubContext.jsx';

export default function OneHubFooter({ onNavigate }) {
  const { categories } = useOneHub();

  return (
    <footer className="bg-zinc-950 text-zinc-300 border-t border-zinc-900">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* About ONE HUB */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="size-9 rounded-xl bg-white text-zinc-950 flex items-center justify-center font-bold text-sm">
                OH
              </div>
              <div>
                <p className="text-base font-bold text-white">ONE HUB</p>
                <p className="text-xs text-zinc-400">Một điểm chạm. Mọi trải nghiệm.</p>
              </div>
            </div>

            <p className="text-sm text-zinc-400 leading-relaxed text-pretty">
              Nền tảng số đa dịch vụ kết nối khách hàng, cơ sở chuyên môn, doanh nghiệp và mạng lưới cộng tác viên trong một hệ sinh thái đặt lịch và chia sẻ giá trị minh bạch.
            </p>

            <div className="text-xs text-zinc-400 space-y-1.5">
              <p>Trụ sở: 251 Vĩnh Viễn, Quận 10, TP. Hồ Chí Minh</p>
              <p className="tabular-nums">Hotline hỗ trợ đối tác: 093 398 9918</p>
              <p>Email: hello@onehub.vn</p>
            </div>
          </div>

          {/* Service Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Danh mục dịch vụ
            </h3>
            <ul className="flex flex-col gap-1 text-sm text-zinc-400">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('category-vertical', { category: cat.slug })}
                    className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors whitespace-nowrap"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Partner & Collaborator Ecosystem */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Đối tác &amp; Hệ sinh thái
            </h3>
            <ul className="flex flex-col gap-1 text-sm text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('partner-portal')}
                  className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors"
                >
                  Đăng ký Doanh nghiệp (Business Portal)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('collaborator')}
                  className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors"
                >
                  Trở thành Cộng tác viên (Affiliate)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('dental-vertical')}
                  className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors"
                >
                  Chuyên khoa Nha khoa HH Dental
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('generator')}
                  className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors"
                >
                  Tạo thẻ QR Voucher CTV
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('reception')}
                  className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors"
                >
                  Quầy Lễ Tân Nha khoa (CRM)
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Support */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Chính sách &amp; Bảo mật
            </h3>
            <ul className="flex flex-col gap-1 text-sm text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors"
                >
                  Quản trị nền tảng
                </button>
              </li>
              <li>
                <a
                  href="#dieu-khoan"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('account');
                  }}
                  className="flex min-h-9 items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white outline-none transition-colors"
                >
                  Điều khoản dịch vụ
                </a>
              </li>
              <li>
                <a
                  href="#bao-mat"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('account');
                  }}
                  className="flex min-h-9 items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white outline-none transition-colors"
                >
                  Chính sách quyền riêng tư
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} ONE HUB Digital Ecosystem. Bảo lưu mọi quyền.</p>
          <p>Khám phá dịch vụ – Kết nối cộng đồng – Đặt lịch dễ dàng.</p>
        </div>
      </div>
    </footer>
  );
}
