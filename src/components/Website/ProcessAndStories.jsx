import React from 'react';
import { Star, Calendar } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    title: 'Tiếp nhận & Chụp phim CT 3D 0đ',
    desc: 'Đón tiếp đúng giờ hẹn trước, chụp phim CT Cone Beam 3D và quét dấu hàm kỹ thuật số miễn phí.',
  },
  {
    num: '02',
    title: 'Bác sĩ CKI tư vấn phác đồ & Chi phí',
    desc: 'Phân tích trực quan trên màn hình 3D, báo giá trọn gói từng hạng mục trước khi khách hàng quyết định.',
  },
  {
    num: '03',
    title: 'Vệ sinh khoang miệng & Vô trùng',
    desc: 'Sát khuẩn khoang miệng và sử dụng bộ khay dụng cụ tiệt trùng đóng gói riêng theo chuẩn Sở Y Tế.',
  },
  {
    num: '04',
    title: 'Điều trị nhẹ nhàng, kiểm soát đau',
    desc: 'Ứng dụng gây tê kiểm soát và thiết bị siêu âm hiện đại giúp quá trình điều trị êm ái, chuẩn xác.',
  },
  {
    num: '05',
    title: 'Tinh chỉnh khớp cắn & Thẩm mỹ',
    desc: 'Kiểm tra kỹ độ khít sát, màu sắc tự nhiên và cảm giác ăn nhai trước khi hoàn tất bàn giao.',
  },
  {
    num: '06',
    title: 'Cấp thẻ bảo hành điện tử & Tái khám',
    desc: 'Kích hoạt bảo hành chính hãng 10–15 năm trên hệ thống và nhắc lịch kiểm tra định kỳ.',
  },
];

const TESTIMONIALS = [
  {
    initials: 'ML',
    avatarClass: 'bg-teal-600/10 text-teal-800',
    name: 'Chị Mai Lan · Quận 3',
    treatment: 'Bọc sứ Ceramill',
    content:
      'Bác sĩ tư vấn giữ tủy tối đa, làm xong dáng răng sáng tự nhiên và ăn nhai thoải mái ngay tuần đầu tiên.',
  },
  {
    initials: 'HN',
    avatarClass: 'bg-sky-600/10 text-sky-800',
    name: 'Anh Hoàng Nam · Quận 10',
    treatment: 'Implant Osstem',
    content:
      'Nhờ chụp CT 3D trước nên bác sĩ đặt 2 trụ rất nhanh khoảng 20 phút, về nhà hầu như không sưng nhức gì.',
  },
  {
    initials: 'TT',
    avatarClass: 'bg-amber-600/10 text-amber-800',
    name: 'Bạn Thu Trang · Tân Bình',
    treatment: 'Niềng Invisalign',
    content:
      'Quét máy iTero 5D thấy trước được kết quả sau niềng, khay trong suốt dễ giao tiếp và được hỗ trợ trả góp 0%.',
  },
];

export default function ProcessAndStories({ onBookNow }) {
  return (
    <section id="cau-chuyen" className="py-14 sm:py-20 bg-background">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 space-y-16">
        {/* Phần 1: Quy trình 6 bước gom trong 1 khung chia lưới gọn (p-5 đồng bộ cột) */}
        <div>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              An toàn &amp; Minh bạch
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-foreground text-balance">
              Quy trình 6 bước chuẩn Sở Y Tế
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted leading-relaxed text-pretty">
              Mọi ca thăm khám tại Nha Khoa HH Dental đều tuân thủ nghiêm ngặt quy trình kiểm soát nhiễm khuẩn và minh bạch phác đồ.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-border bg-surface overflow-hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 border-collapse">
            {STEPS.map((st, index) => (
              <div
                key={st.num}
                className={`p-5 flex flex-col gap-1.5 ${
                  index >= 1 ? 'md:border-border' : ''
                } ${index % 2 === 1 ? 'md:border-l lg:border-l-0' : ''} ${
                  index % 3 !== 0 ? 'lg:border-l lg:border-border' : ''
                } ${index >= 2 ? 'md:border-t md:border-border lg:border-t-0' : ''} ${
                  index >= 3 ? 'lg:border-t lg:border-border' : ''
                }`}
              >
                <span className="font-mono text-xs font-bold text-primary tabular-nums">
                  Bước {st.num}
                </span>
                <h3 className="text-base font-semibold text-foreground truncate">
                  {st.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed line-clamp-2 text-pretty">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Phần 2: Cảm nhận khách hàng thực tế (3 mục -> thẳng 1 cột lên lg:grid-cols-3 theo R3) */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Phản hồi thực tế
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-foreground text-balance">
                Hơn 10.000 khách hàng tin chọn nụ cười mới
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onBookNow && onBookNow('Khám tổng quát & Chụp X-Quang 0đ')}
              className="inline-flex min-h-10 w-fit items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-medium text-primary-foreground whitespace-nowrap outline-none hover:bg-primary-hover transition-colors shrink-0"
            >
              <Calendar className="size-4 shrink-0" aria-hidden="true" />
              <span>Đặt lịch khám ngay</span>
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <article
                key={t.name}
                className="rounded-2xl border border-border bg-surface p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5 text-amber-500" aria-label="Đánh giá 5 trên 5 sao">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                      ))}
                    </div>
                    <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-medium text-primary whitespace-nowrap">
                      {t.treatment}
                    </span>
                  </div>

                  <p className="text-sm text-foreground/90 leading-relaxed line-clamp-2 text-pretty">
                    “{t.content}”
                  </p>
                </div>

                <div className="pt-3.5 border-t border-border flex items-center gap-3">
                  <div
                    aria-hidden="true"
                    className={`size-8 rounded-full font-semibold text-xs flex items-center justify-center shrink-0 ${t.avatarClass}`}
                  >
                    {t.initials}
                  </div>
                  <p className="text-sm font-semibold text-foreground truncate">{t.name}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
