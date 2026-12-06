/**
 * Cấu hình tên miền chính thức cho hệ sinh thái Toàn Mỹ Group (OneTouch)
 */
export const SITE_DOMAIN = 'onetouch-toanmygroup.cloud';
export const SITE_ORIGIN = `https://${SITE_DOMAIN}`;
export const CRM_DOMAIN = 'crm-toanmygroup.cloud';
export const CRM_ORIGIN = `https://${CRM_DOMAIN}/`;
export const SITE_BRAND_NAME = 'Toàn Mỹ Group';
export const SITE_TITLE_DEFAULT =
  'Toàn Mỹ Group (OneTouch) — Một điểm chạm. Mọi trải nghiệm.';
export const SITE_DESCRIPTION_DEFAULT =
  'Hệ sinh thái đa dịch vụ Toàn Mỹ Group tại onetouch-toanmygroup.cloud – Khám phá dịch vụ, Kết nối cộng đồng, Đặt lịch dễ dàng chỉ với một điểm chạm.';

/**
 * Kiểm tra môi trường chạy cục bộ (localhost / LAN) để không làm gãy luồng test dev
 */
export function isLocalDevHost() {
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  return (
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h.startsWith('192.168.') ||
    h.startsWith('10.')
  );
}

/**
 * Trả về Origin chuẩn cho Link chia sẻ, QR Code và SEO:
 * - Trên môi trường Production (kể cả khi mở từ *.workers.dev hoặc www.*): luôn chuẩn hóa về https://onetouch-toanmygroup.cloud
 * - Trên localhost khi lập trình: giữ origin hiện tại để test trực tiếp
 */
export function getCanonicalOrigin() {
  if (isLocalDevHost()) {
    return window.location.origin;
  }
  return SITE_ORIGIN;
}

/**
 * Trả về Origin cho callback xác thực OAuth (Google / Email Recovery):
 * Giữ đúng origin trình duyệt đang mở để cookie/hash PKCE khớp tuyệt đối, fallback về https://onetouch-toanmygroup.cloud
 */
export function getAuthRedirectOrigin() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return SITE_ORIGIN;
}
