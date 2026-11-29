# ONE HUB – Multi-Service Digital Ecosystem

> **"Một điểm chạm. Mọi trải nghiệm."**  
> *Khám phá dịch vụ – Kết nối cộng đồng – Đặt lịch dễ dàng.*

ONE HUB là nền tảng hệ sinh thái số đa dịch vụ kết nối khách hàng, doanh nghiệp cung cấp dịch vụ, cộng tác viên (CTV/Affiliate) và cộng đồng trên một kiến trúc thống nhất, được nâng cấp mở rộng không phá huỷ dữ liệu từ hệ thống **Nha Khoa HH Dental**.

---

## 1. Các lĩnh vực dịch vụ khởi tạo (Configurable Service Categories)

1. **Dental Care** – Chăm sóc răng miệng, nha khoa thẩm mỹ, khám điều trị & đặt lịch nha khoa (Tích hợp trực tiếp **Nha Khoa HH Dental CRM**).
2. **Weight Control** – Kiểm soát cân nặng, tư vấn dinh dưỡng, chương trình quản lý cân nặng.
3. **Studio** – Thu âm, sản xuất âm nhạc, sáng tạo nội dung & podcast.
4. **Live Music** – Cafe âm nhạc, sự kiện live music, đặt bàn và trải nghiệm.
5. **Business Training** – Đào tạo kinh doanh, workshop, kết nối doanh nghiệp & phát triển cộng đồng.

*(Quản trị viên nền tảng có thể thêm mới danh mục dịch vụ động tại `/quan-tri` mà không cần sửa đổi mã nguồn).*

---

## 2. Sơ đồ đường dẫn (URLs & Backward Compatibility)

| Đường dẫn | Chức năng | Trạng thái bảo toàn |
| :--- | :--- | :--- |
| `/` | Trang chủ hệ sinh thái **ONE HUB** | Mới (Minimalist Ecosystem) |
| `/kham-pha` | Khám phá đa danh mục dịch vụ & cơ sở (`?category=...`) | Mới |
| `/doanh-nghiep/:slug` | Hồ sơ chi tiết doanh nghiệp, đánh giá & `BookingWidget` | Mới (`/doanh-nghiep/hh-dental`) |
| `/nha-khoa` | Chuyên trang Y khoa **Nha Khoa HH Dental** đầy đủ | Bảo toàn 100% |
| `/dat-lich` | Trang đặt lịch khám & hỗ trợ `?ref=P102`, `?service=...` | **Bảo toàn 100% mã QR đã in** |
| `/tao-voucher` | Studio thiết kế & xuất ảnh 4K thẻ QR Voucher CTV | **Bảo toàn 100%** |
| `/le-tan` (`#crm`) | Quầy tiếp nhận Lễ Tân đồng bộ trực tiếp Supabase CRM | **Bảo toàn 100%** |
| `/doi-tac` | Cổng Doanh nghiệp (Đăng ký cơ sở, quản lý dịch vụ, lịch hẹn, hoa hồng – Tenant Isolation) | Mới |
| `/cong-tac-vien` | Hệ sinh thái CTV thống nhất (Hợp tác đa thương hiệu, tạo QR, sổ cái hoa hồng) | Mới |
| `/tai-khoan` | Tài khoản khách hàng thống nhất & Chuyển đổi vai trò kiểm thử RBAC | Mới |
| `/quan-tri` | Bảng điều hành tổng Admin (Cấu hình danh mục & Nhật ký bảo mật `audit_logs`) | Mới |

---

## 3. Tài liệu kỹ thuật & Database Migration

- Báo cáo kiểm toán hệ thống & Database: [`docs/ONEHUB_AUDIT.md`](./docs/ONEHUB_AUDIT.md)
- Kiến trúc 13 phân hệ & Bảo mật RLS: [`docs/ONEHUB_ARCHITECTURE.md`](./docs/ONEHUB_ARCHITECTURE.md)
- Kế hoạch mở rộng Database không gián đoạn: [`docs/ONEHUB_MIGRATION_PLAN.md`](./docs/ONEHUB_MIGRATION_PLAN.md)
- Kịch bản SQL Migration tương thích ngược: [`supabase/migrations/20261129000000_onehub_ecosystem.sql`](./supabase/migrations/20261129000000_onehub_ecosystem.sql)

---

## 4. Khởi chạy & Kiểm thử

```bash
# Cài đặt thư viện
npm install

# Chạy môi trường phát triển
npm run dev

# Chạy toàn bộ bộ kiểm thử tự động (ONE HUB Suite + Live Dental CRM E2E)
npm test

# Đóng gói Production
npm run build
```
