import React from 'react';
import { Phone, Calendar } from 'lucide-react';
import Navbar from './Navbar';
import Hero from './Hero';
import Services from './Services';
import Technology from './Technology';
import ProcessAndStories from './ProcessAndStories';
import Footer from './Footer';

export default function MainLanding({ onNavigate, onBookService }) {
  const handleBookNow = (serviceName) => {
    if (onBookService) {
      onBookService(serviceName || '');
    } else {
      onNavigate('booking');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-16 md:pb-0">
      {/* 1. Thanh điều hướng dính đỉnh */}
      <Navbar
        currentRoute="website"
        onNavigate={onNavigate}
        onBookService={handleBookNow}
      />

      <main>
        {/* 2. Hero chuyên khoa mũi nhọn */}
        <Hero onBookNow={handleBookNow} />

        {/* 3. Bảng giá & Danh mục 8 dịch vụ niêm yết */}
        <Services onBookService={handleBookNow} />

        {/* 4. Trang thiết bị y khoa 3D & Tiêu chuẩn vô trùng */}
        <Technology />

        {/* 5. Quy trình 6 bước chuẩn Sở Y Tế & Phản hồi khách hàng */}
        <ProcessAndStories onBookNow={handleBookNow} />
      </main>

      {/* 6. Chân trang & Cổng đối tác kín đáo */}
      <Footer onNavigate={onNavigate} />

      {/* 7. Thanh CTA cố định đáy cho Điện thoại (< md) giúp khách gọi / đặt lịch 1 chạm */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface px-4 py-2.5 md:hidden">
        <div className="grid grid-cols-2 gap-2.5 max-w-lg mx-auto">
          <a
            href="tel:0933989918"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-3 py-2 text-sm font-medium text-foreground whitespace-nowrap outline-none hover:bg-button-hover transition-colors tabular-nums"
          >
            <Phone className="size-4 text-primary shrink-0" aria-hidden="true" />
            <span>093 398 9918</span>
          </a>
          <button
            type="button"
            onClick={() => handleBookNow('Khám tổng quát & Chụp X-Quang 0đ')}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground whitespace-nowrap outline-none hover:bg-primary-hover transition-colors"
          >
            <Calendar className="size-4 shrink-0" aria-hidden="true" />
            <span>Đặt lịch 0đ</span>
          </button>
        </div>
      </div>
    </div>
  );
}
