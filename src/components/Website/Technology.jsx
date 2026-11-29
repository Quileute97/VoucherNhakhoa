import React from 'react';

const TECH_LIST = [
  {
    id: 'ct-cone-beam',
    title: 'Hệ thống chụp phim CT Cone Beam 3D',
    subtitle: 'Chẩn đoán xương hàm 3 chiều',
    image: '/hhdental/tech-ct-cone-beam.webp',
    desc: 'Khảo sát chuẩn xác mật độ xương hàm, ống thần kinh và chân răng ngầm chỉ trong 15 giây với liều tia X an toàn tối đa.',
  },
  {
    id: 'itero-5d',
    title: 'Máy quét dấu hàm iTero Element 5D',
    subtitle: 'Lấy dấu kỹ thuật số & mô phỏng nụ cười',
    image: '/hhdental/tech-itero.webp',
    desc: 'Quét toàn hàm trong 60 giây không cần lấy dấu cao su truyền thống, hiển thị trước mô phỏng dịch chuyển răng ngay tại ghế.',
  },
  {
    id: 'ghe-osstem',
    title: 'Hệ thống ghế điều trị Osstem Hàn Quốc',
    subtitle: 'Vô trùng khép kín chuẩn Sở Y Tế',
    image: '/hhdental/tech-osstem.webp',
    desc: 'Tích hợp khử khuẩn đường nước tự động cùng quy chuẩn mỗi khách hàng một bộ khay dụng cụ tiệt trùng đóng gói riêng biệt.',
  },
];

const CLINIC_METRICS = [
  { value: '100%', label: 'Vật liệu sứ & trụ Implant chính hãng' },
  { value: '1 : 1', label: 'Mỗi khách một bộ dụng cụ vô trùng riêng' },
  { value: '0đ', label: 'Miễn phí khám & chụp phim CT 3D ban đầu' },
  { value: '15 năm', label: 'Bảo hành điện tử minh bạch theo hồ sơ' },
];

export default function Technology() {
  return (
    <section id="cong-nghe" className="py-14 sm:py-20 bg-surface border-t border-border">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16">
        {/* Header khu vực */}
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Cơ sở vật chất &amp; Vô trùng
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-foreground text-balance">
            Trang thiết bị chẩn đoán 3D hiện đại
          </h2>
          <p className="mt-2 text-sm sm:text-base text-muted leading-relaxed text-pretty">
            Đầu tư đồng bộ hệ thống chẩn đoán hình ảnh kỹ thuật số từ Châu Âu và Hàn Quốc giúp rút ngắn thời gian điều trị, chuẩn xác và êm ái tối đa.
          </p>
        </div>

        {/* 3 thiết bị: đi thẳng từ 1 cột lên 3 cột ở lg theo R3 */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {TECH_LIST.map((tech) => (
            <article
              key={tech.id}
              className="rounded-2xl border border-border bg-background/50 overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] w-full bg-secondary overflow-hidden">
                <img
                  src={tech.image}
                  alt={tech.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = '/hhdental/hero-implant.webp';
                  }}
                />
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-medium text-primary truncate">{tech.subtitle}</p>
                  <h3 className="text-base font-semibold text-foreground truncate">
                    {tech.title}
                  </h3>
                </div>

                <p className="mt-2 text-sm text-muted leading-relaxed line-clamp-1">
                  {tech.desc}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Hàng 4 con số tiêu chuẩn: đồng bộ p-5 và chiều cao dòng cố định */}
        <div className="mt-8 rounded-2xl border border-border bg-surface grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-border overflow-hidden">
          {CLINIC_METRICS.map((item, idx) => (
            <div key={idx} className="p-5 flex flex-col justify-between">
              <span className="block text-xl sm:text-2xl font-bold text-primary leading-8 tabular-nums">
                {item.value}
              </span>
              <span className="mt-1.5 block text-sm text-muted leading-5 line-clamp-2 text-pretty">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
