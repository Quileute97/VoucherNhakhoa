import React from 'react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import OneHubLogo from './shared/OneHubLogo.jsx';

export default function OneHubFooter({ onNavigate }) {
  const { businesses } = useOneHub();

  return (
    <footer className="bg-[#06090F] text-slate-300 border-t border-white/10">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* About Toàn Mỹ Group */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <OneHubLogo variant="light" size={38} />
              <div>
                <p className="text-base font-extrabold tracking-tight text-white">Toàn Mỹ Group</p>
                <p className="text-xs text-white/55">Một điểm chạm. Mọi trải nghiệm.</p>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed text-pretty">
              Nền tảng số đa dịch vụ kết nối khách hàng, cơ sở chuyên môn và các Thương hiệu (Brand) trong một hệ sinh thái đặt lịch và chia sẻ giá trị minh bạch.
            </p>

            <div className="text-xs text-slate-400 space-y-1.5">
              <p>Trụ sở: Chung cư Kingdom, Quận 10, TP. Hồ Chí Minh</p>
              <p className="tabular-nums">Hotline hỗ trợ đối tác: 0938 033 032</p>
              <p>Email: ngodinhbao007@gmail.com</p>
            </div>
          </div>

          {/* Brands */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Brand
            </h3>
            <ul className="flex flex-col gap-1 text-sm text-slate-400">
              {businesses.slice(0, 8).map((biz) => (
                <li key={biz.id}>
                  <button
                    type="button"
                    onClick={() =>
                      biz.slug === 'hh-dental'
                        ? onNavigate('dental-vertical')
                        : biz.slug === 'new-hair-salon'
                          ? onNavigate('category-vertical', { category: 'new-hair-salon' })
                          : onNavigate('business-profile', { slug: biz.slug })
                    }
                    className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors whitespace-nowrap truncate"
                  >
                    {biz.name}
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
            <ul className="flex flex-col gap-1 text-sm text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('dental-vertical')}
                  className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors"
                >
                  Chuyên khoa Nha Khoa Toàn Mỹ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('generator')}
                  className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors"
                >
                  Tạo thẻ QR Voucher 4K (1Human Studio)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('reception')}
                  className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-white text-left outline-none transition-colors"
                >
                  Quầy Lễ Tân Nha khoa (Nội bộ)
                </button>
              </li>
              <li>
                <a
                  href="https://crm-toanmygroup.cloud/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-9 w-full items-center rounded-lg px-2 -mx-2 hover:bg-white/5 hover:text-teal-300 text-left outline-none transition-colors"
                >
                  Hệ thống CRM (crm-toanmygroup.cloud)
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Support */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Quản trị &amp; Pháp lý
            </h3>
            <ul className="flex flex-col gap-1 text-sm text-slate-400">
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

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Toàn Mỹ Group. Bảo lưu mọi quyền.</p>
          <p>Khám phá dịch vụ – Kết nối cộng đồng – Đặt lịch dễ dàng.</p>
        </div>
      </div>
    </footer>
  );
}
