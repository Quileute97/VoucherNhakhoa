import React, { useState } from 'react';
import { Phone, Calendar, ShieldCheck, MapPin, Clock } from 'lucide-react';
import Navbar from './Navbar';
import Hero from './Hero';
import Services from './Services';
import Technology from './Technology';
import ProcessAndStories from './ProcessAndStories';
import Footer from './Footer';
import BookingWidget from '../OneHub/shared/BookingWidget.jsx';
import { useOneHub } from '../../context/OneHubContext.jsx';
import { getBusinessBySlugOrId } from '../../services/onehubService.js';

export default function MainLanding({ onNavigate }) {
  const { user, activeRefCode, refreshEcosystem } = useOneHub();
  const hhDental = getBusinessBySlugOrId('hh-dental');
  const [selectedDentalServiceId, setSelectedDentalServiceId] = useState(
    hhDental?.services?.[0]?.id || ''
  );

  const handleBookNow = (serviceName) => {
    if (serviceName && hhDental?.services?.length) {
      const matched = hhDental.services.find(
        (s) => s.name.toLowerCase() === serviceName.toLowerCase()
      );
      if (matched) setSelectedDentalServiceId(matched.id);
    }
    const el = document.querySelector('#dat-lich-nha-khoa');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (onNavigate) {
      onNavigate('booking');
    }
  };

  const handleNavOrScroll = (targetRoute) => {
    if (targetRoute === 'booking') {
      handleBookNow('Khám tổng quát & Chụp X-Quang 0đ');
      return;
    }
    if (onNavigate) onNavigate(targetRoute);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-16 md:pb-0">
      {/* 1. Thanh điều hướng dính đỉnh */}
      <Navbar
        currentRoute="website"
        onNavigate={handleNavOrScroll}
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

        {/* 6. Đặt lịch khám trực tiếp ngay trong chuyên trang Nha khoa (Đồng bộ HH Dental CRM) */}
        {hhDental && (
          <section id="dat-lich-nha-khoa" className="py-14 sm:py-20 bg-surface border-t border-border">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Đặt lịch ngay trên chuyên trang Dental Care
                    </p>
                    <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-foreground text-balance">
                      Đặt lịch khám &amp; chụp phim CT 3D miễn phí (0đ)
                    </h2>
                    <p className="mt-2 text-sm text-muted leading-relaxed text-pretty">
                      Lịch hẹn được đồng bộ trực tiếp sang hệ thống Quầy Lễ Tân HH Dental CRM để ưu tiên tiếp đón ngay khi bạn đến phòng khám.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border bg-background p-5 space-y-3 text-sm">
                    <div className="flex items-center gap-2 font-semibold text-foreground">
                      <ShieldCheck className="size-4 text-primary shrink-0" aria-hidden="true" />
                      <span>Nha Khoa HH Dental · GPHĐ 09252/HCM-GPHĐ</span>
                    </div>
                    <p className="flex items-start gap-2 text-xs text-muted">
                      <MapPin className="size-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                      <span>251 Vĩnh Viễn, Phường 4, Quận 10, TP. Hồ Chí Minh</span>
                    </p>
                    <p className="flex items-center gap-2 text-xs text-muted tabular-nums">
                      <Clock className="size-4 text-primary shrink-0" aria-hidden="true" />
                      <span>T2 – T7: 08:30 – 19:30 · CN: 08:30 – 17:00</span>
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <BookingWidget
                    business={hhDental}
                    preselectedServiceId={selectedDentalServiceId}
                    initialRefCode={activeRefCode}
                    currentUser={user}
                    onBookingCompleted={() => refreshEcosystem()}
                  />
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 7. Chân trang & Cổng đối tác kín đáo */}
      <Footer onNavigate={handleNavOrScroll} />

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
