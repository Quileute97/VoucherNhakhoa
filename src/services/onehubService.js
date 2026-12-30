import {
  supabase,
  verifyPartner,
  createBookingCustomer,
  fetchReceptionWaitingList,
  updateCustomerStatus,
} from '../lib/supabase.js';
import {
  INITIAL_CATEGORIES,
  INITIAL_BUSINESSES,
  INITIAL_LOCATIONS,
  INITIAL_SERVICES,
  INITIAL_BUSINESS_MEMBERS,
  INITIAL_COMMISSION_RULES,
  INITIAL_REVIEWS,
} from '../data/onehubSeed.js';
import { normalizeEmbedImageUrl } from '../utils/imageUrl.js';

const STORAGE_KEY = 'onehub_ecosystem_state_v2';

// In-memory fallback so automated Node.js tests work identically without window.localStorage
let memoryStore = null;

// Client-side action rate limiter (Phase 9 defense-in-depth alongside server RLS)
const rateLimitBuckets = new Map();

export function checkRateLimit(actionKey, maxAttempts = 15, windowMs = 60_000) {
  const now = Date.now();
  const history = (rateLimitBuckets.get(actionKey) || []).filter((ts) => now - ts < windowMs);
  if (history.length >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((windowMs - (now - history[0])) / 1000),
    };
  }
  history.push(now);
  rateLimitBuckets.set(actionKey, history);
  return { allowed: true, retryAfterSeconds: 0 };
}

// Safe deep-clone helper (works across all browsers & older iOS/Zalo WebViews without structuredClone)
function deepClone(val) {
  return JSON.parse(JSON.stringify(val));
}

function makeId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function slugify(input) {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `biz-${Date.now().toString(36)}`;
}

const INITIAL_BLOG_POSTS = [
  {
    id: 'blog-dental-ct-3d',
    slug: 'kham-tong-quat-chup-phim-ct-3d-mien-phi-tai-hh-dental',
    title: 'Khám tổng quát & Chụp phim CT Cone Beam 3D miễn phí tại Nha Khoa Toàn Mỹ Quận 10',
    excerpt:
      'Tìm hiểu quy trình thăm khám nha khoa kỹ thuật số 0đ, phân tích cấu trúc xương hàm 3D và lập phác đồ điều trị chuẩn Sở Y Tế tại Chung cư Kingdom, Quận 10.',
    content: `## Tại sao nên chụp phim CT Cone Beam 3D trước khi điều trị nha khoa?

Chụp phim **CT Cone Beam 3D** giúp bác sĩ quan sát chính xác mật độ xương hàm, vị trí dây thần kinh và chân răng chỉ trong 15 giây với liều tia cực thấp.

### 3 lợi ích nổi bật cho khách hàng tại Toàn Mỹ Group
- **Miễn phí 100% (0đ)** chi phí khám tổng quát và đọc phim cùng Bác sĩ CKI.
- **Phác đồ minh bạch** kèm bảng giá niêm yết rõ ràng trước khi thực hiện.
- **Đặt lịch trực tuyến 30 giây** trên hệ sinh thái Toàn Mỹ Group, không cần chờ đợi tại quầy lễ tân.

## Quy trình đặt lịch khám 0đ tại Chung cư Kingdom, Quận 10

1. Truy cập chuyên trang **Dental Care** trên Toàn Mỹ Group.
2. Chọn khung giờ phù hợp từ 08:30 – 19:30 (Thứ 2 – Thứ 7).
3. Nhận mã xác nhận ưu tiên tiếp đón đồng bộ trực tiếp tới Quầy Lễ Tân Nha Khoa Toàn Mỹ CRM.`,
    coverImageUrl: '/hhdental/tech-ct-cone-beam.webp',
    categorySlug: 'dental-care',
    tags: ['Nha khoa Quận 10', 'CT Cone Beam 3D', 'Khám răng miễn phí'],
    focusKeyword: 'chụp phim CT 3D',
    metaTitle: 'Khám tổng quát & Chụp phim CT 3D miễn phí 0đ | Nha Khoa Toàn Mỹ · Toàn Mỹ Group',
    metaDescription:
      'Đăng ký khám răng tổng quát & chụp phim CT 3D miễn phí 0đ tại Nha Khoa Toàn Mỹ Chung cư Kingdom, Quận 10. Đặt lịch nhanh 30 giây trên Toàn Mỹ Group.',
    canonicalUrl: 'https://onetouch-toanmygroup.cloud/blog/kham-tong-quat-chup-phim-ct-3d-mien-phi-tai-hh-dental',
    status: 'published',
    authorName: 'Ban Biên Tập Toàn Mỹ Group',
    readingMinutes: 3,
    publishedAt: '2026-11-28T09:00:00Z',
    updatedAt: '2026-11-28T09:00:00Z',
  },
  {
    id: 'blog-onehub-ecosystem',
    slug: 'toan-my-group-he-sinh-thai-da-dich-vu-mot-diem-cham',
    title: 'Toàn Mỹ Group — Hệ sinh thái đa dịch vụ Một điểm chạm tại TP. Hồ Chí Minh',
    excerpt:
      'Khám phá 5 chuyên ngành nổi bật trên Toàn Mỹ Group: Dental Care, Weight Control, Studio, Live Music và Business Training với trải nghiệm đặt lịch thống nhất.',
    content: `## Một tài khoản duy nhất cho mọi nhu cầu sống & phát triển

**Toàn Mỹ Group** được xây dựng với triết lý *Một điểm chạm. Mọi trải nghiệm.* giúp kết nối trực tiếp khách hàng với các đối tác chuyên môn đã được xác thực.

### 5 chuyên ngành tiêu biểu hiện có trên Toàn Mỹ Group
- **Dental Care:** Nha Khoa Toàn Mỹ chuẩn Sở Y Tế tích hợp CRM trực tiếp.
- **Weight Control:** Tư vấn dinh dưỡng, kiểm soát cân nặng và đo chỉ số InBody miễn phí.
- **Studio:** Không gian thu âm, podcast và chụp ảnh sáng tạo miễn phí trải nghiệm.
- **Live Music:** Đêm nhạc acoustic, sân khấu nghệ thuật và kết nối cộng đồng.
- **Business Training:** Workshop kỹ năng quản trị, bán hàng và tư duy hệ thống.

> Mọi lịch hẹn đều được quản lý tập trung, minh bạch và hoàn toàn chủ động ngay trên điện thoại của bạn.`,
    coverImageUrl: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80',
    categorySlug: 'business-training',
    tags: ['Toàn Mỹ Group', 'Hệ sinh thái dịch vụ', 'Đặt lịch trực tuyến'],
    focusKeyword: 'Toàn Mỹ Group',
    metaTitle: 'Toàn Mỹ Group — Hệ sinh thái đa dịch vụ Một điểm chạm tại TP.HCM',
    metaDescription:
      'Toàn Mỹ Group kết nối 5 chuyên ngành Dental Care, Weight Control, Studio, Live Music & Business Training. Đặt lịch dễ dàng chỉ trong 30 giây.',
    canonicalUrl: 'https://onetouch-toanmygroup.cloud/blog/toan-my-group-he-sinh-thai-da-dich-vu-mot-diem-cham',
    status: 'published',
    authorName: 'Ban Biên Tập Toàn Mỹ Group',
    readingMinutes: 2,
    publishedAt: '2026-11-29T08:00:00Z',
    updatedAt: '2026-11-29T08:00:00Z',
  },
];

function createInitialState() {
  return {
    categories: deepClone(INITIAL_CATEGORIES),
    businesses: deepClone(INITIAL_BUSINESSES),
    locations: deepClone(INITIAL_LOCATIONS),
    services: deepClone(INITIAL_SERVICES),
    businessMembers: deepClone(INITIAL_BUSINESS_MEMBERS),
    commissionRules: deepClone(INITIAL_COMMISSION_RULES),
    reviews: deepClone(INITIAL_REVIEWS),
    blogPosts: deepClone(INITIAL_BLOG_POSTS),
    collaborators: [
      {
        id: 'collab-p102',
        referralCode: 'P102',
        fullName: 'Đối tác CTV #P102',
        phone: '0909102102',
        email: 'p102@toanmygroup.vn',
        status: 'active',
        joinedBusinessIds: ['biz-hh-dental', 'biz-balancelab', 'biz-sonicroom'],
        createdAt: '2026-10-01T08:00:00Z',
      },
    ],
    bookings: [],
    referrals: [],
    commissionTransactions: [],
    notifications: [
      {
        id: 'notif-welcome',
        recipientRole: 'all',
        title: 'Chào mừng đến với hệ sinh thái Toàn Mỹ Group',
        body: 'Một tài khoản thống nhất để khám phá dịch vụ, đặt lịch nhanh và kết nối đối tác đa lĩnh vực.',
        isRead: false,
        createdAt: new Date().toISOString(),
      },
    ],
    auditLogs: [],
    supportThreads: [],
    deletedServiceIds: [],
  };
}

export function loadEcosystemState() {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const migratedRaw = raw
          .replace(/\/Nha Khoa Toàn Mỹ\//g, '/hhdental/')
          .replace(/ONE HUB/g, 'Toàn Mỹ Group')
          .replace(/@onehub\.vn/gi, '@toanmygroup.vn')
          .replace(/Nha\s+Khoa\s+HH\s+Dental/gi, 'Nha Khoa Toàn Mỹ')
          .replace(/\bHH\s+Dental\b/gi, 'Nha Khoa Toàn Mỹ')
          .replace(/hhdental\.vn/gi, 'onetouch-toanmygroup.cloud')
          .replace(/https:\/\/(onehub|toanmygroup)\.vn/gi, 'https://onetouch-toanmygroup.cloud')
          .replace(/https:\/\/hh-dental-crm\.drminhdat-work\.workers\.dev\/?/gi, 'https://crm-toanmygroup.cloud/');
        const parsed = JSON.parse(migratedRaw);
        if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.businesses)) {
          let stateChanged = migratedRaw !== raw;

          // Auto-merge newly seeded ecosystem categories, partners, services, locations & rules
          // so existing browser sessions immediately receive New Hair Salon without losing user data
          const deletedSvcSet = new Set(Array.isArray(parsed.deletedServiceIds) ? parsed.deletedServiceIds : []);
          const mergeById = (listKey, seedList) => {
            if (!Array.isArray(parsed[listKey])) {
              parsed[listKey] = deepClone(seedList);
              stateChanged = true;
              return;
            }
            parsed[listKey] = parsed[listKey].filter((item) => item && typeof item === 'object' && item.id);
            const existingIds = new Set(parsed[listKey].map((item) => item.id));
            for (const item of seedList) {
              if (listKey === 'services' && deletedSvcSet.has(item.id)) continue;
              if (!existingIds.has(item.id)) {
                parsed[listKey].push(deepClone(item));
                stateChanged = true;
              }
            }
          };

          mergeById('categories', INITIAL_CATEGORIES);
          mergeById('businesses', INITIAL_BUSINESSES);
          mergeById('locations', INITIAL_LOCATIONS);
          mergeById('services', INITIAL_SERVICES);
          mergeById('businessMembers', INITIAL_BUSINESS_MEMBERS);
          mergeById('commissionRules', INITIAL_COMMISSION_RULES);
          mergeById('reviews', INITIAL_REVIEWS);

          // Sync updated New Hair Salon hotline if previously cached with default hotline
          const nhBiz = parsed.businesses.find((b) => b.id === 'biz-new-hair-salon');
          if (nhBiz && nhBiz.phone === '0938 033 032') {
            nhBiz.phone = '0398 501 090';
            stateChanged = true;
          }
          const nhLoc = (parsed.locations || []).find((l) => l.id === 'loc-newhair-q10');
          if (nhLoc && nhLoc.phone === '0938 033 032') {
            nhLoc.phone = '0398 501 090';
            stateChanged = true;
          }

          if (!Array.isArray(parsed.blogPosts)) {
            parsed.blogPosts = deepClone(INITIAL_BLOG_POSTS);
            stateChanged = true;
          }
          if (!Array.isArray(parsed.supportThreads)) {
            parsed.supportThreads = [];
            stateChanged = true;
          }
          if (stateChanged) {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          }
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Failed reading Toàn Mỹ Group state:', err);
    }
    const fresh = createInitialState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }

  if (!memoryStore) {
    memoryStore = createInitialState();
  }
  return memoryStore;
}

export function saveEcosystemState(nextState) {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (err) {
      console.warn('Failed saving Toàn Mỹ Group state:', err);
    }
  } else {
    memoryStore = nextState;
  }
  return nextState;
}

export function resetEcosystemStateForTests() {
  const fresh = createInitialState();
  rateLimitBuckets.clear();
  return saveEcosystemState(fresh);
}

/**
 * Append security & operational audit log (writes to memory/local + attempts Supabase `public.audit_logs`)
 */
export async function recordAuditLog({ action, entity, payload, actor = 'anonymous' }) {
  const state = loadEcosystemState();
  const entry = {
    id: makeId('audit'),
    action,
    entity,
    payload: payload || {},
    actor,
    created_at: new Date().toISOString(),
  };
  state.auditLogs = [entry, ...(state.auditLogs || [])].slice(0, 200);
  saveEcosystemState(state);

  try {
    await supabase.from('audit_logs').insert([
      {
        action,
        entity,
        payload: payload || {},
        actor: String(actor),
      },
    ]);
  } catch {
    // Non-blocking if RLS restricts anonymous audit_logs insert
  }
  return entry;
}

/**
 * Hydrate live data from existing Supabase production tables (`services`, `audit_logs`, `customers`)
 * without ever modifying or overwriting existing records.
 */
export async function syncLiveSupabaseData() {
  const state = loadEcosystemState();

  try {
    const { data: liveDentalServices, error } = await supabase
      .from('services')
      .select('id, code, name, default_price, active')
      .eq('active', true)
      .limit(50);

    if (!error && Array.isArray(liveDentalServices) && liveDentalServices.length > 0) {
      const existingNames = new Set(
        state.services
          .filter((s) => s.businessId === 'biz-hh-dental')
          .map((s) => s.name.toLowerCase())
      );

      let changed = false;
      for (const ls of liveDentalServices) {
        if (!existingNames.has(ls.name.toLowerCase())) {
          state.services.push({
            id: ls.id,
            code: ls.code || 'DENTAL',
            businessId: 'biz-hh-dental',
            categoryId: 'cat-dental-care',
            name: ls.name,
            description: 'Dịch vụ chuyên khoa niêm yết trực tiếp từ hệ thống Nha Khoa Toàn Mỹ CRM.',
            defaultPrice: Number(ls.default_price || 0),
            priceUnit: 'liệu trình',
            durationMinutes: 45,
            imageUrl: '/hhdental/service-boc-su.webp',
            active: Boolean(ls.active),
          });
          changed = true;
        }
      }
      if (changed) saveEcosystemState(state);
    }
  } catch (err) {
    console.warn('Live services sync skipped:', err?.message);
  }

  return loadEcosystemState();
}

// =============================================================================
// MODULE 2: SERVICE CATEGORY MANAGEMENT (Extensible without code rewrites)
// =============================================================================
export function getCategories({ includeInactive = false } = {}) {
  const state = loadEcosystemState();
  const activeBusinesses = state.businesses.filter((b) => b.status === 'active');

  return state.categories
    .filter((c) => includeInactive || c.isActive)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .map((cat) => {
      const providerCount = activeBusinesses.filter((b) =>
        (b.categoryIds || []).includes(cat.id)
      ).length;
      return {
        ...cat,
        providerCount,
      };
    });
}

export async function createServiceCategory(actorUser, payload) {
  if (!actorUser || !['super_admin', 'platform_admin'].includes(actorUser.role)) {
    throw new Error('FORBIDDEN: Chỉ quản trị viên nền tảng mới có quyền thêm danh mục dịch vụ.');
  }
  if (!payload?.name?.trim()) {
    throw new Error('Tên danh mục không được để trống.');
  }

  const state = loadEcosystemState();
  const slug = slugify(payload.slug || payload.name);
  if (state.categories.some((c) => c.slug === slug)) {
    throw new Error(`Danh mục với đường dẫn "${slug}" đã tồn tại.`);
  }

  const newCategory = {
    id: makeId('cat'),
    slug,
    name: payload.name.trim(),
    nameVi: (payload.nameVi || payload.name).trim(),
    shortDescription: (payload.shortDescription || 'Danh mục dịch vụ mở rộng trên Toàn Mỹ Group.').trim(),
    iconName: payload.iconName || 'Layers',
    coverImageUrl:
      payload.coverImageUrl ||
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=80',
    subcategories: Array.isArray(payload.subcategories) ? payload.subcategories : [],
    sortOrder: state.categories.length + 1,
    isActive: true,
  };

  state.categories.push(newCategory);
  saveEcosystemState(state);
  await recordAuditLog({
    action: 'CATEGORY_CREATED',
    entity: 'service_categories',
    payload: { id: newCategory.id, slug },
    actor: actorUser.id,
  });

  return newCategory;
}

// =============================================================================
// MODULE 3 & 4: BUSINESS & SERVICE CATALOG DISCOVERY
// =============================================================================
export function getBusinesses({ categorySlug = 'all', search = '', featuredOnly = false } = {}) {
  const state = loadEcosystemState();
  let targetCategoryId = null;

  if (categorySlug && categorySlug !== 'all') {
    const cat = state.categories.find((c) => c.slug === categorySlug || c.id === categorySlug);
    targetCategoryId = cat ? cat.id : '__none__';
  }

  const q = String(search || '').trim().toLowerCase();

  return state.businesses
    .filter((b) => b.status === 'active')
    .filter((b) => (!featuredOnly ? true : Boolean(b.isFeatured)))
    .filter((b) => (!targetCategoryId ? true : (b.categoryIds || []).includes(targetCategoryId)))
    .filter((b) => {
      if (!q) return true;
      const bizServices = state.services.filter((s) => s.businessId === b.id && s.active);
      return (
        b.name.toLowerCase().includes(q) ||
        (b.tagline || '').toLowerCase().includes(q) ||
        (b.description || '').toLowerCase().includes(q) ||
        (b.address || '').toLowerCase().includes(q) ||
        bizServices.some((s) => s.name.toLowerCase().includes(q))
      );
    })
    .map((b) => enrichBusiness(b, state));
}

export function getBusinessBySlugOrId(slugOrId) {
  const state = loadEcosystemState();
  const biz = state.businesses.find((b) => b.slug === slugOrId || b.id === slugOrId);
  return biz ? enrichBusiness(biz, state) : null;
}

function enrichBusiness(biz, state) {
  const categories = state.categories.filter((c) => (biz.categoryIds || []).includes(c.id));
  const services = state.services.filter((s) => s.businessId === biz.id && s.active !== false);
  const locations = state.locations.filter((l) => l.businessId === biz.id);
  const reviews = state.reviews.filter((r) => r.businessId === biz.id);
  const commissionRules = state.commissionRules.filter((r) => r.businessId === biz.id && r.isActive);

  return {
    ...biz,
    categories,
    services,
    locations,
    reviews,
    commissionRules,
  };
}

/**
 * Register a new multi-category Business on Toàn Mỹ Group (Phase 6)
 */
export async function registerBusiness(actorUser, payload) {
  const rl = checkRateLimit(`register_biz_${actorUser?.id || 'anon'}`, 5, 60_000);
  if (!rl.allowed) {
    throw new Error(`Thao tác quá nhanh. Vui lòng thử lại sau ${rl.retryAfterSeconds} giây.`);
  }

  if (!payload?.name?.trim()) {
    throw new Error('Vui lòng nhập tên Thương hiệu (Brand).');
  }
  if (!Array.isArray(payload.categoryIds) || payload.categoryIds.length === 0) {
    throw new Error('Vui lòng chọn ít nhất một danh mục dịch vụ hoạt động.');
  }
  if (!payload?.phone?.trim()) {
    throw new Error('Vui lòng nhập số điện thoại liên hệ của cơ sở.');
  }

  const state = loadEcosystemState();
  const baseSlug = slugify(payload.slug || payload.name);
  const uniqueSlug = state.businesses.some((b) => b.slug === baseSlug)
    ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`
    : baseSlug;

  const ownerId = actorUser?.id || makeId('usr-owner');
  const bizId = makeId('biz');
  const defaultRate = Number(payload.defaultCommissionRate ?? 10);

  const newBiz = {
    id: bizId,
    slug: uniqueSlug,
    name: payload.name.trim(),
    tagline: (payload.tagline || 'Đối tác dịch vụ chính thức trên Toàn Mỹ Group').trim(),
    description: (payload.description || `${payload.name.trim()} – Đặt lịch nhanh trên Toàn Mỹ Group.`).trim(),
    logoUrl: payload.logoUrl || '',
    coverImageUrl:
      normalizeEmbedImageUrl(payload.coverImageUrl) ||
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    ownerUserId: ownerId,
    categoryIds: [...new Set(payload.categoryIds)],
    phone: payload.phone.trim(),
    email: (payload.email || actorUser?.email || '').trim(),
    websiteUrl: payload.websiteUrl || '',
    city: payload.city || 'TP. Hồ Chí Minh',
    district: payload.district || '',
    address: (payload.address || 'TP. Hồ Chí Minh').trim(),
    ratingAvg: 5.0,
    reviewCount: 0,
    isVerified: false,
    isFeatured: false,
    status: 'active',
    legacyCrmMode: null,
    defaultCommissionRate: defaultRate,
    metadata: {},
  };

  state.businesses.push(newBiz);

  // Owner membership for strict tenant isolation
  state.businessMembers.push({
    id: makeId('mem'),
    businessId: bizId,
    userId: ownerId,
    fullName: actorUser?.fullName || payload.ownerName || 'Chủ doanh nghiệp',
    email: newBiz.email,
    role: 'business_owner',
    status: 'active',
  });

  // Main location
  state.locations.push({
    id: makeId('loc'),
    businessId: bizId,
    name: 'Cơ sở chính',
    address: newBiz.address,
    city: newBiz.city,
    phone: newBiz.phone,
    openingHours: payload.openingHours || '08:30 – 20:00',
    isMain: true,
  });

  // Default commission rule
  state.commissionRules.push({
    id: makeId('rule'),
    businessId: bizId,
    serviceId: null,
    name: `Hoa hồng mặc định ${newBiz.name}`,
    commissionType: 'percentage',
    commissionValue: defaultRate,
    isActive: true,
  });

  // Initial service if supplied
  if (payload.initialServiceName?.trim()) {
    state.services.push({
      id: makeId('srv'),
      code: 'S1',
      businessId: bizId,
      categoryId: newBiz.categoryIds[0],
      name: payload.initialServiceName.trim(),
      description: 'Dịch vụ tiêu biểu đặt lịch trực tuyến trên Toàn Mỹ Group.',
      defaultPrice: Number(payload.initialServicePrice || 0),
      priceUnit: 'lần',
      durationMinutes: 60,
      active: true,
    });
  }

  saveEcosystemState(state);
  await recordAuditLog({
    action: 'BUSINESS_REGISTERED',
    entity: 'businesses',
    payload: { businessId: bizId, slug: uniqueSlug, categories: newBiz.categoryIds },
    actor: ownerId,
  });

  return enrichBusiness(newBiz, state);
}

// =============================================================================
// TENANT ISOLATION GUARD (Phase 6 & Phase 9 Security)
// =============================================================================
export function canUserAccessBusiness(user, businessId, allowedRoles = ['business_owner', 'business_manager', 'employee']) {
  if (!user || !businessId) return false;
  if (['super_admin', 'platform_admin'].includes(user.role)) return true;

  const state = loadEcosystemState();
  const biz = state.businesses.find((b) => b.id === businessId);
  if (!biz) return false;

  const userEmail = String(user.email || '').trim().toLowerCase();
  const bizEmail = String(biz.email || '').trim().toLowerCase();

  if (
    (biz.ownerUserId === user.id || (userEmail && bizEmail && userEmail === bizEmail)) &&
    allowedRoles.includes('business_owner')
  ) {
    return true;
  }

  return state.businessMembers.some(
    (m) =>
      m.businessId === businessId &&
      (m.userId === user.id ||
        (userEmail && m.email && String(m.email).trim().toLowerCase() === userEmail)) &&
      m.status === 'active' &&
      allowedRoles.includes(m.role)
  );
}

export function assertTenantAccess(user, businessId, allowedRoles) {
  if (!canUserAccessBusiness(user, businessId, allowedRoles)) {
    const err = new Error('TENANT_ISOLATION_VIOLATION: Bạn không có quyền truy cập dữ liệu riêng tư của Thương hiệu (Brand) này.');
    err.code = 'TENANT_ISOLATION_VIOLATION';
    throw err;
  }
}

/**
 * Returns strictly isolated workspace data for a single Business tenant.
 * Never leaks another business's customers, bookings, or commissions.
 */
export function getTenantWorkspaceData(user, businessId) {
  assertTenantAccess(user, businessId);
  const state = loadEcosystemState();
  const biz = state.businesses.find((b) => b.id === businessId);
  if (!biz) throw new Error('Không tìm thấy doanh nghiệp.');

  const bookings = state.bookings.filter((b) => b.businessId === businessId);
  const services = state.services.filter((s) => s.businessId === businessId);
  const locations = state.locations.filter((l) => l.businessId === businessId);
  const members = state.businessMembers.filter((m) => m.businessId === businessId);
  const commissionRules = state.commissionRules.filter((r) => r.businessId === businessId);
  const commissions = state.commissionTransactions.filter((tx) => tx.businessId === businessId);
  const collaborators = state.collaborators.filter((c) =>
    (c.joinedBusinessIds || []).includes(businessId)
  );

  // Aggregate unique customers ONLY from this business's bookings
  const customerMap = new Map();
  for (const bk of bookings) {
    const key = bk.customerPhone || bk.customerName;
    const prev = customerMap.get(key) || {
      phone: bk.customerPhone,
      name: bk.customerName,
      email: bk.customerEmail || '',
      bookingCount: 0,
      totalSpent: 0,
      lastBookingAt: bk.createdAt,
    };
    prev.bookingCount += 1;
    if (bk.status === 'completed') {
      prev.totalSpent += Number(bk.totalAmount || 0);
    }
    customerMap.set(key, prev);
  }

  const completedRevenue = bookings
    .filter((b) => b.status === 'completed')
    .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);

  const totalCommissionAccrued = commissions
    .filter((c) => c.status !== 'reversed')
    .reduce((sum, c) => sum + Number(c.commissionAmount || 0), 0);

  return {
    business: enrichBusiness(biz, state),
    bookings,
    services,
    locations,
    members,
    commissionRules,
    commissions,
    collaborators,
    customers: [...customerMap.values()],
    analytics: {
      totalBookings: bookings.length,
      completedBookings: bookings.filter((b) => b.status === 'completed').length,
      referredBookings: bookings.filter((b) => Boolean(b.referralCode)).length,
      completedRevenue,
      totalCommissionAccrued,
    },
  };
}

export async function addBusinessService(user, businessId, serviceInput) {
  assertTenantAccess(user, businessId, ['business_owner', 'business_manager']);
  if (!serviceInput?.name?.trim()) throw new Error('Tên sản phẩm / gói dịch vụ không được để trống.');

  const state = loadEcosystemState();
  const biz = state.businesses.find((b) => b.id === businessId);
  const newService = {
    id: makeId('srv'),
    code: serviceInput.code || `S${state.services.filter((s) => s.businessId === businessId).length + 1}`,
    businessId,
    categoryId: serviceInput.categoryId || biz?.categoryIds?.[0] || 'cat-dental-care',
    name: serviceInput.name.trim(),
    description: (serviceInput.description || '').trim(),
    defaultPrice: Math.max(0, Number(serviceInput.defaultPrice || 0)),
    priceUnit: (serviceInput.priceUnit || 'gói').trim(),
    durationMinutes: Math.max(15, Number(serviceInput.durationMinutes || 45)),
    imageUrl: normalizeEmbedImageUrl(serviceInput.imageUrl) || biz?.coverImageUrl || '',
    active: true,
  };

  state.services.push(newService);
  saveEcosystemState(state);
  await recordAuditLog({
    action: 'SERVICE_CREATED',
    entity: 'services',
    payload: { businessId, serviceId: newService.id, name: newService.name },
    actor: user.id,
  });
  return newService;
}

export async function updateBusinessProfile(user, businessId, profileInput) {
  assertTenantAccess(user, businessId, ['business_owner', 'business_manager']);
  const state = loadEcosystemState();
  const biz = state.businesses.find((b) => b.id === businessId);
  if (!biz) throw new Error('Không tìm thấy hồ sơ Thương hiệu (Brand).');

  if (profileInput.name !== undefined) {
    const cleanName = String(profileInput.name || '').trim();
    if (!cleanName) throw new Error('Tên Thương hiệu (Brand) không được để trống.');
    biz.name = cleanName;
  }
  if (profileInput.tagline !== undefined) biz.tagline = String(profileInput.tagline || '').trim();
  if (profileInput.description !== undefined) biz.description = String(profileInput.description || '').trim();
  if (profileInput.phone !== undefined) biz.phone = String(profileInput.phone || '').trim();
  if (profileInput.email !== undefined) biz.email = String(profileInput.email || '').trim();
  if (profileInput.address !== undefined) biz.address = String(profileInput.address || '').trim();
  if (profileInput.district !== undefined) biz.district = String(profileInput.district || '').trim();
  if (profileInput.city !== undefined) biz.city = String(profileInput.city || '').trim();
  if (profileInput.websiteUrl !== undefined) biz.websiteUrl = String(profileInput.websiteUrl || '').trim();
  if (profileInput.coverImageUrl !== undefined && String(profileInput.coverImageUrl).trim()) {
    biz.coverImageUrl = normalizeEmbedImageUrl(profileInput.coverImageUrl);
  }
  if (Array.isArray(profileInput.categoryIds) && profileInput.categoryIds.length > 0) {
    biz.categoryIds = [...new Set(profileInput.categoryIds)];
  }

  // Optional landing page highlights & opening hours stored cleanly on business metadata & main location
  biz.metadata = biz.metadata || {};
  if (profileInput.highlights !== undefined) {
    biz.metadata.highlights = Array.isArray(profileInput.highlights)
      ? profileInput.highlights.map((h) => String(h).trim()).filter(Boolean)
      : String(profileInput.highlights || '')
          .split('\n')
          .map((h) => h.trim())
          .filter(Boolean);
  }
  if (profileInput.openingHours !== undefined) {
    const cleanHours = String(profileInput.openingHours || '').trim();
    biz.metadata.openingHours = cleanHours;
    const mainLoc = state.locations.find((l) => l.businessId === businessId && l.isMain) ||
      state.locations.find((l) => l.businessId === businessId);
    if (mainLoc) {
      if (cleanHours) mainLoc.openingHours = cleanHours;
      if (profileInput.address !== undefined && biz.address) mainLoc.address = biz.address;
      if (profileInput.phone !== undefined && biz.phone) mainLoc.phone = biz.phone;
    }
  }

  saveEcosystemState(state);
  await recordAuditLog({
    action: 'BUSINESS_PROFILE_UPDATED',
    entity: 'businesses',
    payload: { businessId, name: biz.name },
    actor: user.id,
  });

  return enrichBusiness(biz, state);
}

export async function updateBusinessService(user, businessId, serviceId, serviceInput) {
  assertTenantAccess(user, businessId, ['business_owner', 'business_manager']);
  const state = loadEcosystemState();
  const srv = state.services.find((s) => s.id === serviceId && s.businessId === businessId);
  if (!srv) throw new Error('Không tìm thấy sản phẩm / gói dịch vụ.');

  if (serviceInput.name !== undefined) {
    const cleanName = String(serviceInput.name || '').trim();
    if (!cleanName) throw new Error('Tên sản phẩm / gói dịch vụ không được để trống.');
    srv.name = cleanName;
  }
  if (serviceInput.description !== undefined) srv.description = String(serviceInput.description || '').trim();
  if (serviceInput.defaultPrice !== undefined) srv.defaultPrice = Math.max(0, Number(serviceInput.defaultPrice || 0));
  if (serviceInput.priceUnit !== undefined) srv.priceUnit = String(serviceInput.priceUnit || 'gói').trim();
  if (serviceInput.durationMinutes !== undefined) srv.durationMinutes = Math.max(15, Number(serviceInput.durationMinutes || 45));
  if (serviceInput.imageUrl !== undefined) srv.imageUrl = normalizeEmbedImageUrl(serviceInput.imageUrl);
  if (serviceInput.active !== undefined) srv.active = Boolean(serviceInput.active);

  saveEcosystemState(state);
  await recordAuditLog({
    action: 'SERVICE_UPDATED',
    entity: 'services',
    payload: { businessId, serviceId: srv.id, name: srv.name, price: srv.defaultPrice },
    actor: user.id,
  });
  return srv;
}

export async function deleteBusinessService(user, businessId, serviceId) {
  assertTenantAccess(user, businessId, ['business_owner', 'business_manager']);
  const state = loadEcosystemState();
  const srv = state.services.find((s) => s.id === serviceId && s.businessId === businessId);
  if (!srv) throw new Error('Không tìm thấy sản phẩm / gói dịch vụ cần xóa.');

  state.services = state.services.filter((s) => !(s.id === serviceId && s.businessId === businessId));
  if (!Array.isArray(state.deletedServiceIds)) state.deletedServiceIds = [];
  if (!state.deletedServiceIds.includes(serviceId)) {
    state.deletedServiceIds.push(serviceId);
  }
  saveEcosystemState(state);
  await recordAuditLog({
    action: 'SERVICE_DELETED',
    entity: 'services',
    payload: { businessId, serviceId, name: srv.name },
    actor: user.id,
  });
  return true;
}

export async function addBusinessLocation(user, businessId, locInput) {
  assertTenantAccess(user, businessId, ['business_owner', 'business_manager']);
  if (!locInput?.name?.trim() || !locInput?.address?.trim()) {
    throw new Error('Vui lòng nhập tên chi nhánh và địa chỉ.');
  }
  const state = loadEcosystemState();
  const loc = {
    id: makeId('loc'),
    businessId,
    name: locInput.name.trim(),
    address: locInput.address.trim(),
    city: locInput.city || 'TP. Hồ Chí Minh',
    phone: locInput.phone || '',
    openingHours: locInput.openingHours || '08:30 – 19:30',
    isMain: false,
  };
  state.locations.push(loc);
  saveEcosystemState(state);
  return loc;
}

export async function addBusinessMember(user, businessId, memberInput) {
  assertTenantAccess(user, businessId, ['business_owner', 'business_manager']);
  if (!memberInput?.fullName?.trim()) throw new Error('Vui lòng nhập họ tên nhân sự.');
  const state = loadEcosystemState();
  const member = {
    id: makeId('mem'),
    businessId,
    userId: memberInput.userId || makeId('usr-staff'),
    fullName: memberInput.fullName.trim(),
    email: (memberInput.email || '').trim(),
    role: ['business_manager', 'employee'].includes(memberInput.role) ? memberInput.role : 'employee',
    status: 'active',
  };
  state.businessMembers.push(member);
  saveEcosystemState(state);
  return member;
}

export async function upsertCommissionRule(user, businessId, ruleInput) {
  assertTenantAccess(user, businessId, ['business_owner', 'business_manager']);
  const val = Number(ruleInput.commissionValue);
  if (Number.isNaN(val) || val < 0) throw new Error('Mức hoa hồng không hợp lệ.');
  if (ruleInput.commissionType === 'percentage' && val > 80) {
    throw new Error('Tỷ lệ hoa hồng phần trăm tối đa 80%.');
  }

  const state = loadEcosystemState();
  const rule = {
    id: makeId('rule'),
    businessId,
    serviceId: ruleInput.serviceId || null,
    name: (ruleInput.name || 'Quy tắc hoa hồng CTV').trim(),
    commissionType: ruleInput.commissionType === 'fixed' ? 'fixed' : 'percentage',
    commissionValue: val,
    isActive: true,
  };

  // Deactivate previous default rule if serviceId matches
  for (const r of state.commissionRules) {
    if (r.businessId === businessId && (r.serviceId || null) === (rule.serviceId || null)) {
      r.isActive = false;
    }
  }
  state.commissionRules.push(rule);
  saveEcosystemState(state);
  return rule;
}

// =============================================================================
// MODULE 7 & 8: COLLABORATOR ECOSYSTEM & COMMISSION CALCULATION
// =============================================================================
export async function resolveReferralCollaborator(refCodeInput) {
  if (!refCodeInput || !String(refCodeInput).trim()) return null;
  const clean = String(refCodeInput).trim();
  const upper = clean.toUpperCase();

  const state = loadEcosystemState();
  const localMatch = state.collaborators.find(
    (c) => c.referralCode.toUpperCase() === upper || c.phone === clean
  );

  // Also check live Supabase `public.partners` so ALL existing dental CTVs (P102, REF-..., phones) work!
  const supaRes = await verifyPartner(clean);
  if (supaRes.success && supaRes.partner) {
    const p = supaRes.partner;
    if (!localMatch) {
      const synced = {
        id: `collab-${p.id}`,
        legacyPartnerId: p.id,
        referralCode: p.code,
        fullName: p.name,
        phone: p.phone || '',
        email: '',
        status: 'active',
        joinedBusinessIds: ['biz-hh-dental'],
        createdAt: new Date().toISOString(),
      };
      state.collaborators.push(synced);
      saveEcosystemState(state);
      return synced;
    }
    if (!localMatch.legacyPartnerId) {
      localMatch.legacyPartnerId = p.id;
      saveEcosystemState(state);
    }
    return localMatch;
  }

  return localMatch || null;
}

export async function registerOrGetCollaborator(payload) {
  if (!payload?.fullName?.trim() || !payload?.phone?.trim()) {
    throw new Error('Vui lòng nhập họ tên và số điện thoại đăng ký CTV.');
  }

  const state = loadEcosystemState();
  const desiredCode = payload.referralCode?.trim()
    ? payload.referralCode.trim().toUpperCase()
    : `OH-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const existing = state.collaborators.find(
    (c) => c.referralCode.toUpperCase() === desiredCode || c.phone === payload.phone.trim()
  );
  if (existing) return existing;

  const newCollab = {
    id: makeId('collab'),
    userId: payload.userId || null,
    referralCode: desiredCode,
    fullName: payload.fullName.trim(),
    phone: payload.phone.trim(),
    email: (payload.email || '').trim(),
    status: 'active',
    joinedBusinessIds: payload.joinedBusinessIds || ['biz-hh-dental'],
    createdAt: new Date().toISOString(),
  };

  state.collaborators.push(newCollab);
  saveEcosystemState(state);
  return newCollab;
}

export function joinBusinessAsCollaborator(collaboratorId, businessId) {
  const state = loadEcosystemState();
  const collab = state.collaborators.find(
    (c) => c.id === collaboratorId || c.referralCode === collaboratorId
  );
  if (!collab) throw new Error('Không tìm thấy hồ sơ cộng tác viên.');
  if (!state.businesses.some((b) => b.id === businessId)) {
    throw new Error('Không tìm thấy doanh nghiệp.');
  }

  if (!collab.joinedBusinessIds.includes(businessId)) {
    collab.joinedBusinessIds.push(businessId);
    saveEcosystemState(state);
  }
  return collab;
}

export function calculateCommissionAmount({ bookingAmount, serviceId, commissionRules, fallbackRate = 10 }) {
  const amount = Math.max(0, Number(bookingAmount || 0));
  const activeRules = (commissionRules || []).filter((r) => r.isActive);

  // Service-specific rule takes precedence over business-wide default rule
  const matchedRule =
    activeRules.find((r) => r.serviceId && r.serviceId === serviceId) ||
    activeRules.find((r) => !r.serviceId) ||
    null;

  if (!matchedRule) {
    return {
      ruleId: null,
      commissionType: 'percentage',
      commissionRate: fallbackRate,
      commissionAmount: Math.round((amount * fallbackRate) / 100),
    };
  }

  if (matchedRule.commissionType === 'fixed') {
    return {
      ruleId: matchedRule.id,
      commissionType: 'fixed',
      commissionRate: null,
      commissionAmount: Math.round(Number(matchedRule.commissionValue || 0)),
    };
  }

  const rate = Number(matchedRule.commissionValue || 0);
  return {
    ruleId: matchedRule.id,
    commissionType: 'percentage',
    commissionRate: rate,
    commissionAmount: Math.round((amount * rate) / 100),
  };
}

export async function getCollaboratorDashboardData(codeOrId) {
  const state = loadEcosystemState();
  let collab = state.collaborators.find(
    (c) => c.id === codeOrId || c.referralCode.toUpperCase() === String(codeOrId || '').toUpperCase()
  );

  if (!collab && codeOrId) {
    collab = await resolveReferralCollaborator(codeOrId);
  }
  if (!collab) {
    collab = state.collaborators[0];
  }

  const refUpper = collab.referralCode.toUpperCase();
  const attributedBookings = state.bookings.filter(
    (b) => (b.referralCode || '').toUpperCase() === refUpper || b.collaboratorId === collab.id
  );

  // Also pull live Dental CRM customers attributed to this partner on Supabase!
  let liveDentalLeads = [];
  try {
    const waiting = await fetchReceptionWaitingList();
    if (waiting.success) {
      liveDentalLeads = waiting.data.filter(
        (c) => (c.partnerCode || '').toUpperCase() === refUpper
      );
    }
  } catch {
    // Ignore network error
  }

  const commissions = state.commissionTransactions.filter(
    (tx) => tx.collaboratorId === collab.id || (tx.referralCode || '').toUpperCase() === refUpper
  );

  const joinedBusinesses = state.businesses
    .filter((b) => (collab.joinedBusinessIds || []).includes(b.id))
    .map((b) => enrichBusiness(b, state));

  return {
    collaborator: collab,
    joinedBusinesses,
    allBusinesses: state.businesses.filter((b) => b.status === 'active').map((b) => enrichBusiness(b, state)),
    attributedBookings,
    liveDentalLeads,
    commissions,
    summary: {
      totalReferrals: attributedBookings.length + liveDentalLeads.length,
      completedBookings:
        attributedBookings.filter((b) => b.status === 'completed').length +
        liveDentalLeads.filter((c) => c.status === 'completed').length,
      pendingCommission: commissions
        .filter((c) => c.status === 'pending' || c.status === 'approved')
        .reduce((s, c) => s + Number(c.commissionAmount || 0), 0),
      paidCommission: commissions
        .filter((c) => c.status === 'paid')
        .reduce((s, c) => s + Number(c.commissionAmount || 0), 0),
    },
  };
}

// =============================================================================
// MODULE 5: UNIFIED BOOKING ENGINE + EXISTING DENTAL CRM BRIDGE
// =============================================================================
export async function createUnifiedBooking({
  businessId = 'biz-hh-dental',
  serviceId = null,
  serviceName = '',
  locationId = null,
  customerUser = null,
  customerName,
  customerPhone,
  customerEmail = '',
  appointmentDate,
  appointmentTime = '09:30',
  notes = '',
  referralCode = '',
  voucherAmount = 0,
}) {
  const rl = checkRateLimit(`booking_${customerPhone || 'anon'}`, 10, 60_000);
  if (!rl.allowed) {
    return {
      success: false,
      error: `Bạn gửi yêu cầu quá nhanh. Vui lòng thử lại sau ${rl.retryAfterSeconds} giây.`,
    };
  }

  const cleanName = String(customerName || '').trim();
  const cleanPhone = String(customerPhone || '').trim();
  const digits = cleanPhone.replace(/\D/g, '');

  if (!cleanName) {
    return { success: false, error: 'Chưa nhập họ và tên người đặt lịch.' };
  }
  if (digits.length < 9 || digits.length > 11) {
    return { success: false, error: 'Số điện thoại cần từ 9 đến 11 chữ số.' };
  }

  const state = loadEcosystemState();
  const biz =
    state.businesses.find((b) => b.id === businessId || b.slug === businessId) ||
    state.businesses[0];

  const cleanServiceId = serviceId ? String(serviceId).trim() : '';
  const cleanServiceName = serviceName ? String(serviceName).trim() : '';

  // Service package is optional (có thể bỏ trống): only match when explicitly chosen
  const matchedService = cleanServiceId
    ? state.services.find((s) => s.id === cleanServiceId && s.businessId === biz.id) ||
      state.services.find((s) => s.id === cleanServiceId) ||
      null
    : cleanServiceName
      ? state.services.find(
          (s) => s.businessId === biz.id && s.name.toLowerCase() === cleanServiceName.toLowerCase()
        ) || null
      : null;

  const resolvedServiceName =
    cleanServiceName || matchedService?.name || 'Tư vấn trực tiếp tại cơ sở (Chưa chọn gói)';
  const unitPrice = Number(matchedService?.defaultPrice ?? 0);

  // Auto-detect active 500k voucher from browser storage if not explicitly passed
  let effectiveVoucherAmount = Number(voucherAmount || 0);
  let activeStoredVoucherRef = '';
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const rawV = window.localStorage.getItem('tmg_claimed_voucher_500k_v1');
      if (rawV) {
        const parsedV = JSON.parse(rawV);
        if (parsedV?.amount) effectiveVoucherAmount = Math.max(effectiveVoucherAmount, Number(parsedV.amount));
        if (parsedV?.inviterRef) activeStoredVoucherRef = String(parsedV.inviterRef).trim().toUpperCase();
      }
    } catch {
      // Ignore
    }
  }

  const inputRef = (referralCode || activeStoredVoucherRef || '').trim();

  // Resolve collaborator attribution if referralCode provided
  const collaborator = inputRef ? await resolveReferralCollaborator(inputRef) : null;
  const effectiveRefCode = collaborator?.referralCode || (inputRef ? inputRef.toUpperCase() : '');

  let bookingCode = `OH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  let legacyCustomer = null;

  // ĐỒNG BỘ 100% LỊCH HẸN TRÊN TOÀN HỆ SINH THÁI VỀ TOÀN MỸ CRM (https://crm-toanmygroup.cloud/)
  // Trong môi trường browser thực tế (hoặc đối với biz-hh-dental), luôn đẩy trực tiếp vào bảng `public.customers`!
  const shouldPushLiveCrm =
    typeof window !== 'undefined' || biz.legacyCrmMode === 'hh_dental_customers';

  if (shouldPushLiveCrm) {
    const crmRes = await createBookingCustomer({
      name: cleanName,
      phone: cleanPhone,
      treatment: resolvedServiceName,
      businessName: biz.id === 'biz-hh-dental' ? '' : biz.name,
      appointmentDate: appointmentDate || new Date().toISOString().slice(0, 10),
      appointmentTime,
      note: notes,
      refCode: effectiveRefCode,
      voucherAmount: effectiveVoucherAmount,
    });

    if (!crmRes.success) {
      return crmRes;
    }

    bookingCode = crmRes.bookingCode || bookingCode;
    legacyCustomer = crmRes.customer || null;
  }

  const newBooking = {
    id: makeId('bk'),
    bookingCode,
    businessId: biz.id,
    businessName: biz.name,
    businessSlug: biz.slug,
    categoryId: matchedService?.categoryId || biz.categoryIds?.[0] || null,
    locationId: locationId || state.locations.find((l) => l.businessId === biz.id)?.id || null,
    customerUserId: customerUser?.id || null,
    legacyDentalCustomerId: legacyCustomer?.id || null,
    customerName: cleanName,
    customerPhone: cleanPhone,
    customerEmail: String(customerEmail || '').trim(),
    serviceId: matchedService?.id || null,
    serviceName: resolvedServiceName,
    appointmentDate: appointmentDate || new Date().toISOString().slice(0, 10),
    appointmentTime,
    notes: String(notes || '').trim(),
    referralCode: effectiveRefCode || null,
    collaboratorId: collaborator?.id || null,
    totalAmount: unitPrice,
    paymentStatus: 'unpaid',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  const freshState = loadEcosystemState();
  freshState.bookings.unshift(newBooking);

  if (effectiveRefCode) {
    freshState.referrals.unshift({
      id: makeId('ref'),
      referralCode: effectiveRefCode,
      collaboratorId: collaborator?.id || null,
      businessId: biz.id,
      bookingId: newBooking.id,
      attributionStatus: 'attributed',
      createdAt: new Date().toISOString(),
    });
  }

  saveEcosystemState(freshState);

  await recordAuditLog({
    action: 'BOOKING_CREATED',
    entity: 'bookings',
    payload: {
      bookingCode,
      businessId: biz.id,
      referralCode: effectiveRefCode || null,
      syncedDentalCrm: Boolean(legacyCustomer),
    },
    actor: customerUser?.id || cleanPhone,
  });

  return {
    success: true,
    bookingCode,
    booking: newBooking,
    customer: legacyCustomer,
    partnerCode: effectiveRefCode || null,
  };
}

/**
 * Update booking lifecycle status & trigger automatic commission calculation when `completed`
 */
export async function updateBookingLifecycleStatus(user, bookingId, nextStatus, actualAmountOverride) {
  const state = loadEcosystemState();
  const bk = state.bookings.find((b) => b.id === bookingId || b.bookingCode === bookingId);
  if (!bk) throw new Error('Không tìm thấy lịch hẹn.');

  assertTenantAccess(user, bk.businessId);

  bk.status = nextStatus;
  if (actualAmountOverride !== undefined && actualAmountOverride !== null) {
    bk.totalAmount = Math.max(0, Number(actualAmountOverride));
  }

  // Sync status to existing Dental CRM `customers` table if linked
  if (bk.legacyDentalCustomerId) {
    const dentalStatusMap = {
      pending: 'lead',
      confirmed: 'lead',
      arrived: 'arrived',
      in_progress: 'treating',
      completed: 'completed',
    };
    const mapped = dentalStatusMap[nextStatus];
    if (mapped) {
      await updateCustomerStatus(bk.legacyDentalCustomerId, mapped);
    }
  }

  let generatedCommission = null;
  if (nextStatus === 'completed' && (bk.collaboratorId || bk.referralCode)) {
    const existingTx = state.commissionTransactions.find((tx) => tx.bookingId === bk.id);
    if (!existingTx) {
      const biz = state.businesses.find((b) => b.id === bk.businessId);
      const bizRules = state.commissionRules.filter((r) => r.businessId === bk.businessId && r.isActive);
      // For free 0đ initial dental checkups that convert into treatment, allow override or minimum base
      const effectiveGross = Number(bk.totalAmount || 0);
      const calc = calculateCommissionAmount({
        bookingAmount: effectiveGross,
        serviceId: bk.serviceId,
        commissionRules: bizRules,
        fallbackRate: biz?.defaultCommissionRate ?? 10,
      });

      generatedCommission = {
        id: makeId('com'),
        bookingId: bk.id,
        bookingCode: bk.bookingCode,
        businessId: bk.businessId,
        businessName: bk.businessName,
        collaboratorId: bk.collaboratorId,
        referralCode: bk.referralCode,
        ruleId: calc.ruleId,
        grossBookingAmount: effectiveGross,
        commissionRate: calc.commissionRate,
        commissionAmount: calc.commissionAmount,
        status: 'approved',
        createdAt: new Date().toISOString(),
      };
      state.commissionTransactions.unshift(generatedCommission);

      // Mark referral converted
      const ref = state.referrals.find((r) => r.bookingId === bk.id);
      if (ref) ref.attributionStatus = 'converted';
    }
  }

  saveEcosystemState(state);
  await recordAuditLog({
    action: 'BOOKING_STATUS_UPDATED',
    entity: 'bookings',
    payload: { bookingId: bk.id, nextStatus, commissionId: generatedCommission?.id || null },
    actor: user.id,
  });

  return { booking: bk, commission: generatedCommission };
}

export function addBusinessReview({ businessId, reviewerName, serviceName, rating, comment }) {
  if (!reviewerName?.trim() || !comment?.trim()) {
    throw new Error('Vui lòng nhập tên và nội dung đánh giá.');
  }
  const cleanRating = Math.min(5, Math.max(1, Number(rating || 5)));
  const state = loadEcosystemState();
  const biz = state.businesses.find((b) => b.id === businessId);
  if (!biz) throw new Error('Không tìm thấy doanh nghiệp.');

  const review = {
    id: makeId('rev'),
    businessId,
    reviewerName: reviewerName.trim(),
    serviceName: serviceName || '',
    rating: cleanRating,
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };
  state.reviews.unshift(review);

  const bizReviews = state.reviews.filter((r) => r.businessId === businessId);
  const avg = bizReviews.reduce((s, r) => s + r.rating, 0) / bizReviews.length;
  biz.ratingAvg = Number(avg.toFixed(2));
  biz.reviewCount = bizReviews.length;

  saveEcosystemState(state);
  return review;
}

export function getCustomerBookings(userOrPhone) {
  const state = loadEcosystemState();
  if (!userOrPhone) return [];
  const uid = typeof userOrPhone === 'object' ? userOrPhone.id : null;
  const phone = typeof userOrPhone === 'object' ? userOrPhone.phone : String(userOrPhone);

  return state.bookings.filter(
    (b) => (uid && b.customerUserId === uid) || (phone && b.customerPhone === phone)
  );
}

export async function createAdminServicePackage(actorUser, payload) {
  if (!actorUser || !['super_admin', 'platform_admin'].includes(actorUser.role)) {
    throw new Error('FORBIDDEN: Chỉ quản trị viên mới có quyền thêm gói dịch vụ mới.');
  }
  if (!payload?.name?.trim()) {
    throw new Error('Vui lòng nhập tên gói dịch vụ.');
  }
  if (!payload?.categoryId) {
    throw new Error('Vui lòng chọn ngành áp dụng cho gói dịch vụ.');
  }

  const state = loadEcosystemState();
  const category = state.categories.find(
    (c) => c.id === payload.categoryId || c.slug === payload.categoryId
  );
  if (!category) {
    throw new Error('Không tìm thấy ngành hàng đã chọn.');
  }

  let business = payload.businessId
    ? state.businesses.find((b) => b.id === payload.businessId)
    : state.businesses.find((b) => (b.categoryIds || []).includes(category.id));

  // If this is a brand-new industry with no business yet, auto-provision a flagship Toàn Mỹ Group unit
  if (!business) {
    const newBizId = makeId('biz');
    business = {
      id: newBizId,
      slug: `${category.slug}-hub`,
      name: `Toàn Mỹ Group ${category.name}`,
      tagline: category.shortDescription || `Đơn vị đại diện chuyên ngành ${category.name}`,
      description: `Cơ sở dịch vụ chính thức thuộc chuyên ngành ${category.name} trên hệ sinh thái Toàn Mỹ Group.`,
      logoUrl: '',
      coverImageUrl: category.coverImageUrl,
      ownerUserId: actorUser.id,
      categoryIds: [category.id],
      phone: '0938 033 032',
      email: 'ngodinhbao007@gmail.com',
      websiteUrl: '',
      city: 'TP. Hồ Chí Minh',
      district: 'Quận 10',
      address: 'Chung cư Kingdom, Quận 10, TP. Hồ Chí Minh',
      ratingAvg: 5.0,
      reviewCount: 0,
      isVerified: true,
      isFeatured: true,
      status: 'active',
      legacyCrmMode: null,
      defaultCommissionRate: 10,
      metadata: {},
    };
    state.businesses.push(business);
  }

  const priceNum = Math.max(0, Number(payload.defaultPrice || 0));
  const durationNum = Math.max(15, Number(payload.durationMinutes || 60));

  const newService = {
    id: makeId('srv'),
    code: payload.code?.trim() || `PKG-${Math.floor(100 + Math.random() * 900)}`,
    businessId: business.id,
    categoryId: category.id,
    name: payload.name.trim(),
    description: (
      payload.description ||
      `Gói dịch vụ ${payload.name.trim()} thuộc chuyên ngành ${category.name} trên Toàn Mỹ Group.`
    ).trim(),
    defaultPrice: priceNum,
    priceUnit: (payload.priceUnit || 'gói').trim(),
    durationMinutes: durationNum,
    imageUrl: payload.imageUrl?.trim() || category.coverImageUrl,
    active: payload.active !== false,
    isFeatured: Boolean(payload.isFeatured),
  };

  state.services.unshift(newService);
  saveEcosystemState(state);

  await recordAuditLog({
    action: 'ADMIN_SERVICE_CREATED',
    entity: 'services',
    payload: { id: newService.id, name: newService.name, categoryId: category.id, price: priceNum },
    actor: actorUser.id,
  });

  return newService;
}

export async function deleteAdminServicePackage(actorUser, serviceId) {
  if (!actorUser || !['super_admin', 'platform_admin'].includes(actorUser.role)) {
    throw new Error('FORBIDDEN: Chỉ quản trị viên mới có quyền xóa gói dịch vụ.');
  }
  const state = loadEcosystemState();
  const target = state.services.find((s) => s.id === serviceId);
  if (!target) throw new Error('Không tìm thấy gói dịch vụ cần xóa.');

  state.services = state.services.filter((s) => s.id !== serviceId);
  saveEcosystemState(state);

  await recordAuditLog({
    action: 'ADMIN_SERVICE_DELETED',
    entity: 'services',
    payload: { id: serviceId, name: target.name },
    actor: actorUser.id,
  });
  return true;
}

// =============================================================================
// MODULE 10: SEO BLOG MANAGEMENT (Admin Studio + Public Reader)
// =============================================================================
export function getBlogPosts({ status = 'all', categorySlug = 'all', search = '' } = {}) {
  const state = loadEcosystemState();
  const posts = Array.isArray(state.blogPosts) ? state.blogPosts : [];
  const q = String(search || '').trim().toLowerCase();

  return posts
    .filter((p) => (status === 'all' ? true : p.status === status))
    .filter((p) => (categorySlug === 'all' ? true : p.categorySlug === categorySlug))
    .filter((p) => {
      if (!q) return true;
      return (
        (p.title || '').toLowerCase().includes(q) ||
        (p.excerpt || '').toLowerCase().includes(q) ||
        (p.focusKeyword || '').toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => new Date(b.updatedAt || b.publishedAt || 0) - new Date(a.updatedAt || a.publishedAt || 0));
}

export function getBlogPostBySlug(slug) {
  const state = loadEcosystemState();
  const posts = Array.isArray(state.blogPosts) ? state.blogPosts : [];
  return posts.find((p) => p.slug === slug || p.id === slug) || null;
}

export async function saveBlogPost(actorUser, payload) {
  if (!actorUser || !['super_admin', 'platform_admin'].includes(actorUser.role)) {
    throw new Error('FORBIDDEN: Chỉ quản trị viên mới có quyền soạn thảo và xuất bản bài Blog.');
  }
  if (!payload?.title?.trim()) {
    throw new Error('Vui lòng nhập tiêu đề bài viết (H1).');
  }
  if (!payload?.content?.trim()) {
    throw new Error('Vui lòng nhập nội dung bài viết.');
  }

  const state = loadEcosystemState();
  if (!Array.isArray(state.blogPosts)) state.blogPosts = [];

  const isUpdate = Boolean(payload.id && state.blogPosts.some((p) => p.id === payload.id));
  const rawSlug = slugify(payload.slug || payload.title);
  const slugExists = state.blogPosts.some((p) => p.slug === rawSlug && p.id !== payload.id);
  const finalSlug = slugExists ? `${rawSlug}-${Math.floor(100 + Math.random() * 900)}` : rawSlug;

  const words = payload.content.trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(words / 200));
  const now = new Date().toISOString();
  const cleanTags = Array.isArray(payload.tags)
    ? payload.tags.map((t) => String(t).trim()).filter(Boolean)
    : String(payload.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

  const postObj = {
    id: isUpdate ? payload.id : makeId('blog'),
    slug: finalSlug,
    title: payload.title.trim(),
    excerpt: (payload.excerpt || payload.metaDescription || payload.content.slice(0, 155)).trim(),
    content: payload.content.trim(),
    coverImageUrl:
      payload.coverImageUrl?.trim() ||
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80',
    categorySlug: payload.categorySlug || 'dental-care',
    tags: cleanTags,
    focusKeyword: (payload.focusKeyword || '').trim(),
    metaTitle: (payload.metaTitle || payload.title).trim(),
    metaDescription: (payload.metaDescription || payload.excerpt || '').trim(),
    canonicalUrl: (payload.canonicalUrl || '').trim(),
    status: payload.status === 'draft' ? 'draft' : 'published',
    authorName: (payload.authorName || actorUser.fullName || 'Ban Biên Tập Toàn Mỹ Group').trim(),
    readingMinutes,
    publishedAt: isUpdate
      ? state.blogPosts.find((p) => p.id === payload.id)?.publishedAt || now
      : now,
    updatedAt: now,
  };

  if (isUpdate) {
    state.blogPosts = state.blogPosts.map((p) => (p.id === postObj.id ? postObj : p));
  } else {
    state.blogPosts.unshift(postObj);
  }

  saveEcosystemState(state);
  await recordAuditLog({
    action: isUpdate ? 'BLOG_UPDATED' : 'BLOG_CREATED',
    entity: 'blog_posts',
    payload: { id: postObj.id, slug: postObj.slug, status: postObj.status },
    actor: actorUser.id,
  });

  return postObj;
}

export async function deleteBlogPost(actorUser, postId) {
  if (!actorUser || !['super_admin', 'platform_admin'].includes(actorUser.role)) {
    throw new Error('FORBIDDEN: Chỉ quản trị viên mới có quyền xóa bài Blog.');
  }
  const state = loadEcosystemState();
  const target = (state.blogPosts || []).find((p) => p.id === postId);
  if (!target) throw new Error('Không tìm thấy bài viết.');

  state.blogPosts = (state.blogPosts || []).filter((p) => p.id !== postId);
  saveEcosystemState(state);

  await recordAuditLog({
    action: 'BLOG_DELETED',
    entity: 'blog_posts',
    payload: { id: postId, title: target.title },
    actor: actorUser.id,
  });
  return true;
}

export async function getPlatformAdminOverview(user) {
  if (!user || !['super_admin', 'platform_admin'].includes(user.role)) {
    throw new Error('FORBIDDEN: Chỉ Super Admin hoặc Platform Admin mới được xem bảng điều hành tổng.');
  }

  const state = loadEcosystemState();
  let remoteAuditLogs = [];
  try {
    const { data } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(15);
    if (Array.isArray(data)) remoteAuditLogs = data;
  } catch {
    // Ignore
  }

  return {
    categories: getCategories({ includeInactive: true }),
    businesses: state.businesses.map((b) => enrichBusiness(b, state)),
    services: state.services,
    blogPosts: getBlogPosts({ status: 'all' }),
    supportThreads: getSupportThreads(),
    collaborators: state.collaborators,
    bookings: state.bookings,
    commissions: state.commissionTransactions,
    auditLogs: [...state.auditLogs, ...remoteAuditLogs].slice(0, 30),
  };
}

// =============================================================================
// MODULE 11: CUSTOMER LIVE SUPPORT (Bottom-Corner Widget + Admin Live Inbox)
// =============================================================================
function buildSmartSupportReply(rawText, routeContext = '') {
  const q = String(rawText || '').toLowerCase();
  const phoneMatch = rawText.match(/(?:0|\+84)\s*\d[\d\s.-]{7,10}\d/);

  if (phoneMatch) {
    const cleanPhone = phoneMatch[0].replace(/[^\d+]/g, '');
    return {
      text: `Cảm ơn bạn! Tư vấn viên Toàn Mỹ Group đã ghi nhận số điện thoại ${cleanPhone} và sẽ gọi hỗ trợ trực tiếp trong ít phút. Nếu cần gấp, bạn có thể bấm gọi ngay Hotline 0938 033 032.`,
      ctaLabel: 'Đặt lịch ưu tiên 0đ',
      ctaRoute: 'booking',
    };
  }

  if (
    q.includes('nha khoa') ||
    q.includes('răng') ||
    q.includes('implant') ||
    q.includes('niềng') ||
    q.includes('ct 3d') ||
    q.includes('khám')
  ) {
    return {
      text: 'Tại chuyên khoa Nha Khoa Toàn Mỹ (Chung cư Kingdom, Quận 10), khách hàng đặt lịch trước được Miễn phí 100% (0đ) khám tổng quát & chụp phim CT Cone Beam 3D cùng Bác sĩ CKI. Bạn muốn giữ lịch khung giờ nào ạ?',
      ctaLabel: 'Đặt lịch khám răng 0đ',
      ctaRoute: 'dental-vertical',
    };
  }

  if (q.includes('giá') || q.includes('chi phí') || q.includes('bao nhiêu') || q.includes('bảng giá')) {
    return {
      text: 'Toàn bộ gói dịch vụ thuộc 5 chuyên ngành của Toàn Mỹ Group đều niêm yết công khai, nhiều gói trải nghiệm đầu tiên hoàn toàn Miễn phí (0đ). Bạn có thể xem chi tiết bảng giá minh bạch ngay tại trang Khám phá.',
      ctaLabel: 'Xem bảng giá dịch vụ',
      ctaRoute: 'explore',
    };
  }

  if (q.includes('địa chỉ') || q.includes('ở đâu') || q.includes('giờ mở cửa') || q.includes('làm việc')) {
    return {
      text: 'Trụ sở chính Toàn Mỹ Group & Nha Khoa Toàn Mỹ: Chung cư Kingdom, Quận 10, TP.HCM. Giờ làm việc: Thứ 2 – Thứ 7 (08:30 – 19:30) và Chủ Nhật (08:30 – 17:00). Hotline hỗ trợ 24/7: 0938 033 032.',
      ctaLabel: null,
      ctaRoute: null,
    };
  }

  if (
    q.includes('voucher') ||
    q.includes('mã giới thiệu') ||
    q.includes('ctv') ||
    q.includes('cộng tác viên') ||
    q.includes('hoa hồng')
  ) {
    return {
      text: 'Khi đặt lịch kèm Mã giới thiệu CTV (ví dụ: P102), quyền lợi ưu đãi của bạn sẽ được áp dụng tự động. Nếu bạn muốn hợp tác làm CTV hoặc tạo thẻ QR Voucher, đội ngũ Toàn Mỹ Group sẵn sàng hỗ trợ ngay!',
      ctaLabel: 'Tạo thẻ QR Voucher',
      ctaRoute: 'generator',
    };
  }

  if (q.includes('tư vấn viên') || q.includes('nhân viên') || q.includes('gặp người') || q.includes('gọi lại')) {
    return {
      text: 'Đã chuyển yêu cầu của bạn tới bàn trực Tư vấn viên Toàn Mỹ Group! Bạn vui lòng để lại Số điện thoại ngay trong khung chat này (hoặc gọi 0938 033 032) để chuyên viên kết nối ngay lập tức nhé.',
      ctaLabel: null,
      ctaRoute: null,
    };
  }

  return {
    text: `Cảm ơn bạn đã nhắn tin cho Toàn Mỹ Group${routeContext ? ` (${routeContext})` : ''}! Tư vấn viên trực tuyến đã nhận được tin nhắn và sẽ phản hồi ngay. Bạn có thể để lại Số điện thoại để được ưu tiên gọi tư vấn trong 3 phút nhé!`,
    ctaLabel: 'Khám phá dịch vụ',
    ctaRoute: 'explore',
  };
}

export function getSupportThreads() {
  const state = loadEcosystemState();
  const list = Array.isArray(state.supportThreads) ? state.supportThreads : [];
  return [...list].sort(
    (a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)
  );
}

export function getOrCreateSupportThread({
  sessionId,
  customerName = '',
  customerPhone = '',
  routeContext = '',
} = {}) {
  const cleanSession = String(sessionId || 'guest-default').trim();
  const state = loadEcosystemState();
  if (!Array.isArray(state.supportThreads)) state.supportThreads = [];

  let thread = state.supportThreads.find((t) => t.sessionId === cleanSession);
  if (!thread) {
    const now = new Date().toISOString();
    thread = {
      id: makeId('sup'),
      sessionId: cleanSession,
      customerName: customerName.trim() || 'Khách hàng trực tuyến',
      customerPhone: customerPhone.trim() || '',
      routeContext: routeContext || 'Trang chủ',
      status: 'open', // 'open' | 'resolved'
      humanAssigned: false,
      unreadForAdmin: false,
      unreadForCustomer: false,
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: makeId('msg'),
          sender: 'agent',
          senderName: 'CSKH Toàn Mỹ Group',
          text: 'Xin chào! 👋 Đội ngũ Live Support Toàn Mỹ Group đang trực tuyến. Bạn cần tư vấn dịch vụ, kiểm tra bảng giá hay đặt lịch ưu tiên 0đ hôm nay ạ?',
          createdAt: now,
        },
      ],
    };
    state.supportThreads.unshift(thread);
    saveEcosystemState(state);
  }
  return thread;
}

export function sendCustomerSupportMessage({
  sessionId,
  text,
  customerName = '',
  customerPhone = '',
  routeContext = '',
} = {}) {
  const rl = checkRateLimit(`live_support_${sessionId || 'anon'}`, 20, 60_000);
  if (!rl.allowed) {
    throw new Error(`Bạn gửi tin nhắn quá nhanh. Vui lòng đợi ${rl.retryAfterSeconds} giây.`);
  }

  const cleanText = String(text || '').trim();
  if (!cleanText) {
    throw new Error('Vui lòng nhập nội dung tin nhắn.');
  }

  const state = loadEcosystemState();
  if (!Array.isArray(state.supportThreads)) state.supportThreads = [];

  const cleanSession = String(sessionId || 'guest-default').trim();
  let thread = state.supportThreads.find((t) => t.sessionId === cleanSession);
  const now = new Date().toISOString();

  if (!thread) {
    thread = {
      id: makeId('sup'),
      sessionId: cleanSession,
      customerName: customerName.trim() || 'Khách hàng trực tuyến',
      customerPhone: customerPhone.trim() || '',
      routeContext: routeContext || 'Trang chủ',
      status: 'open',
      humanAssigned: false,
      unreadForAdmin: true,
      unreadForCustomer: false,
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    state.supportThreads.unshift(thread);
  }

  const extractedPhone = cleanText.match(/(?:0|\+84)\s*\d[\d\s.-]{7,10}\d/);
  if (customerName.trim()) thread.customerName = customerName.trim();
  if (customerPhone.trim()) {
    thread.customerPhone = customerPhone.trim();
  } else if (extractedPhone && !thread.customerPhone) {
    thread.customerPhone = extractedPhone[0].replace(/[^\d+]/g, '');
  }
  if (routeContext) thread.routeContext = routeContext;

  thread.status = 'open';
  thread.unreadForAdmin = true;
  thread.updatedAt = now;

  thread.messages.push({
    id: makeId('msg'),
    sender: 'customer',
    senderName: thread.customerName || 'Khách hàng',
    text: cleanText,
    createdAt: now,
  });

  // Instant smart reply when human agent hasn't taken over the thread yet
  if (!thread.humanAssigned) {
    const auto = buildSmartSupportReply(cleanText, routeContext);
    thread.messages.push({
      id: makeId('msg'),
      sender: 'bot',
      senderName: 'Trợ lý Toàn Mỹ Group',
      text: auto.text,
      ctaLabel: auto.ctaLabel || null,
      ctaRoute: auto.ctaRoute || null,
      createdAt: new Date(Date.now() + 250).toISOString(),
    });
  }

  saveEcosystemState(state);
  return thread;
}

export function updateSupportCustomerContact({
  sessionId,
  customerName = '',
  customerPhone = '',
} = {}) {
  const cleanPhone = String(customerPhone || '').trim();
  if (!cleanPhone) {
    throw new Error('Vui lòng nhập số điện thoại liên hệ.');
  }

  const state = loadEcosystemState();
  if (!Array.isArray(state.supportThreads)) state.supportThreads = [];
  const cleanSession = String(sessionId || 'guest-default').trim();
  let thread = state.supportThreads.find((t) => t.sessionId === cleanSession);
  const now = new Date().toISOString();

  if (!thread) {
    getOrCreateSupportThread({ sessionId: cleanSession, customerName, customerPhone: cleanPhone });
    return updateSupportCustomerContact({ sessionId: cleanSession, customerName, customerPhone: cleanPhone });
  }

  if (customerName.trim()) thread.customerName = customerName.trim();
  thread.customerPhone = cleanPhone;
  thread.unreadForAdmin = true;
  thread.status = 'open';
  thread.updatedAt = now;

  thread.messages.push({
    id: makeId('msg'),
    sender: 'bot',
    senderName: 'CSKH Toàn Mỹ Group',
    text: `Đã lưu thông tin liên hệ: ${thread.customerName} (${thread.customerPhone}). Chuyên viên Toàn Mỹ Group sẽ kết nối hỗ trợ bạn ngay!`,
    createdAt: now,
  });

  saveEcosystemState(state);
  return thread;
}

export async function replySupportThread(actorUser, threadId, text) {
  if (!actorUser || !['super_admin', 'platform_admin', 'business_owner', 'employee'].includes(actorUser.role)) {
    throw new Error('FORBIDDEN: Bạn không có quyền phản hồi hội thoại hỗ trợ.');
  }
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    throw new Error('Vui lòng nhập nội dung phản hồi.');
  }

  const state = loadEcosystemState();
  const thread = (state.supportThreads || []).find((t) => t.id === threadId);
  if (!thread) {
    throw new Error('Không tìm thấy phiên hội thoại hỗ trợ.');
  }

  const now = new Date().toISOString();
  thread.humanAssigned = true;
  thread.status = 'open';
  thread.unreadForAdmin = false;
  thread.unreadForCustomer = true;
  thread.updatedAt = now;

  thread.messages.push({
    id: makeId('msg'),
    sender: 'agent',
    senderName: actorUser.fullName || 'Tư vấn viên Toàn Mỹ Group',
    text: cleanText,
    createdAt: now,
  });

  saveEcosystemState(state);
  await recordAuditLog({
    action: 'SUPPORT_REPLIED',
    entity: 'support_threads',
    payload: { threadId, customerPhone: thread.customerPhone },
    actor: actorUser.id,
  });
  return thread;
}

export function markSupportThreadRead({ sessionId = '', threadId = '', viewer = 'customer' } = {}) {
  const state = loadEcosystemState();
  const list = state.supportThreads || [];
  const thread = threadId
    ? list.find((t) => t.id === threadId)
    : list.find((t) => t.sessionId === sessionId);
  if (!thread) return null;

  if (viewer === 'admin') {
    thread.unreadForAdmin = false;
  } else {
    thread.unreadForCustomer = false;
  }
  saveEcosystemState(state);
  return thread;
}

export async function resolveSupportThread(actorUser, threadId) {
  if (!actorUser || !['super_admin', 'platform_admin'].includes(actorUser.role)) {
    throw new Error('FORBIDDEN: Chỉ quản trị viên mới có quyền đóng phiên hỗ trợ.');
  }
  const state = loadEcosystemState();
  const thread = (state.supportThreads || []).find((t) => t.id === threadId);
  if (!thread) throw new Error('Không tìm thấy phiên hỗ trợ.');

  thread.status = thread.status === 'resolved' ? 'open' : 'resolved';
  thread.unreadForAdmin = false;
  thread.updatedAt = new Date().toISOString();
  saveEcosystemState(state);
  return thread;
}
