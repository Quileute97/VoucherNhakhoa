-- =============================================================================
-- ONE HUB MULTI-SERVICE ECOSYSTEM MIGRATION (NON-DESTRUCTIVE & IDEMPOTENT)
-- Target: Shared Supabase PostgreSQL Instance (Preserves HH Dental CRM 100%)
-- Existing Tables Preserved: partners, customers, services, profiles, audit_logs
-- =============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. NON-DESTRUCTIVE EXTENSIONS TO EXISTING PROFILES TABLE
-- -----------------------------------------------------------------------------
ALTER TABLE IF EXISTS public.profiles
  ADD COLUMN IF NOT EXISTS platform_role text DEFAULT 'customer',
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- -----------------------------------------------------------------------------
-- 2. SERVICE CATEGORIES (Configurable Multi-Vertical Registry)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.service_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  name_vi text NOT NULL,
  short_description text NOT NULL,
  icon_name text NOT NULL DEFAULT 'Sparkles',
  cover_image_url text,
  subcategories jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 3. BUSINESSES & MULTI-CATEGORY MAPPING & LOCATIONS & MEMBERS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  tagline text,
  description text,
  logo_url text,
  cover_image_url text,
  owner_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  phone text,
  email text,
  website_url text,
  city text DEFAULT 'TP. Hồ Chí Minh',
  address text,
  rating_avg numeric(3,2) NOT NULL DEFAULT 5.00,
  review_count integer NOT NULL DEFAULT 0,
  is_verified boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'suspended')),
  legacy_crm_mode text, -- e.g. 'hh_dental_customers' for Dental Care CRM sync
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.business_categories (
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.service_categories(id) ON DELETE CASCADE,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (business_id, category_id)
);

CREATE TABLE IF NOT EXISTS public.business_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text,
  phone text,
  role text NOT NULL CHECK (role IN ('business_owner', 'business_manager', 'employee')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('invited', 'active', 'inactive')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (business_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.service_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name text NOT NULL,
  address text NOT NULL,
  district text,
  city text NOT NULL DEFAULT 'TP. Hồ Chí Minh',
  phone text,
  opening_hours text DEFAULT '08:30 – 19:30',
  is_main boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 4. NON-DESTRUCTIVE EXTENSION TO EXISTING `public.services` TABLE
-- -----------------------------------------------------------------------------
ALTER TABLE IF EXISTS public.services
  ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.service_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS duration_minutes integer DEFAULT 45,
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS price_unit text DEFAULT 'lần',
  ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- -----------------------------------------------------------------------------
-- 5. UNIFIED CUSTOMER PROFILES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customer_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text,
  email text,
  avatar_url text,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 6. COLLABORATORS (Unified Ecosystem Linked to Existing `public.partners`)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.collaborators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  legacy_partner_id uuid UNIQUE REFERENCES public.partners(id) ON DELETE SET NULL,
  referral_code text NOT NULL UNIQUE,
  full_name text NOT NULL,
  phone text,
  email text,
  tier text NOT NULL DEFAULT 'standard',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'suspended')),
  bank_name text,
  bank_account_no text,
  bank_account_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.collaborator_businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collaborator_id uuid NOT NULL REFERENCES public.collaborators(id) ON DELETE CASCADE,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  custom_ref_code text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'paused')),
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (collaborator_id, business_id)
);

-- -----------------------------------------------------------------------------
-- 7. BOOKINGS, BOOKING ITEMS, REFERRALS & REVIEWS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code text NOT NULL UNIQUE,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE RESTRICT,
  category_id uuid REFERENCES public.service_categories(id) ON DELETE SET NULL,
  location_id uuid REFERENCES public.service_locations(id) ON DELETE SET NULL,
  customer_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_profile_id uuid REFERENCES public.customer_profiles(id) ON DELETE SET NULL,
  legacy_dental_customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text,
  appointment_date date NOT NULL,
  appointment_time text NOT NULL,
  notes text,
  referral_code text,
  collaborator_id uuid REFERENCES public.collaborators(id) ON DELETE SET NULL,
  legacy_partner_id uuid REFERENCES public.partners(id) ON DELETE SET NULL,
  subtotal_amount numeric(14,2) NOT NULL DEFAULT 0,
  discount_amount numeric(14,2) NOT NULL DEFAULT 0,
  total_amount numeric(14,2) NOT NULL DEFAULT 0,
  payment_status text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'arrived', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.booking_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  service_name text NOT NULL,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price numeric(14,2) NOT NULL DEFAULT 0,
  line_total numeric(14,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code text NOT NULL,
  collaborator_id uuid REFERENCES public.collaborators(id) ON DELETE SET NULL,
  legacy_partner_id uuid REFERENCES public.partners(id) ON DELETE SET NULL,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  booking_id uuid UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  source_channel text NOT NULL DEFAULT 'qr_or_link',
  attribution_status text NOT NULL DEFAULT 'attributed' CHECK (attribution_status IN ('clicked', 'attributed', 'converted', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  booking_id uuid REFERENCES public.bookings(id) ON DELETE SET NULL,
  customer_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewer_name text NOT NULL,
  service_name text,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 8. COMMISSION RULES, COMMISSION TRANSACTIONS, INTEGRATIONS & NOTIFICATIONS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.commission_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  service_id uuid REFERENCES public.services(id) ON DELETE CASCADE,
  name text NOT NULL,
  commission_type text NOT NULL DEFAULT 'percentage' CHECK (commission_type IN ('percentage', 'fixed')),
  commission_value numeric(14,2) NOT NULL CHECK (commission_value >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.commission_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid UNIQUE NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE RESTRICT,
  collaborator_id uuid REFERENCES public.collaborators(id) ON DELETE SET NULL,
  legacy_partner_id uuid REFERENCES public.partners(id) ON DELETE SET NULL,
  rule_id uuid REFERENCES public.commission_rules(id) ON DELETE SET NULL,
  gross_booking_amount numeric(14,2) NOT NULL DEFAULT 0,
  commission_rate numeric(6,2),
  commission_amount numeric(14,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'reversed')),
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.partner_integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  integration_type text NOT NULL CHECK (integration_type IN ('hh_dental_crm', 'webhook', 'calendar_sync')),
  endpoint_url text,
  signing_algorithm text DEFAULT 'HMAC-SHA256',
  is_active boolean NOT NULL DEFAULT true,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  collaborator_id uuid REFERENCES public.collaborators(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  notification_type text NOT NULL DEFAULT 'system',
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for fast discovery, attribution, and tenant isolation
CREATE INDEX IF NOT EXISTS idx_businesses_status_featured ON public.businesses(status, is_featured);
CREATE INDEX IF NOT EXISTS idx_business_categories_cat ON public.business_categories(category_id);
CREATE INDEX IF NOT EXISTS idx_services_business ON public.services(business_id);
CREATE INDEX IF NOT EXISTS idx_bookings_business_status ON public.bookings(business_id, status);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_user ON public.bookings(customer_user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_referral_code ON public.bookings(referral_code);
CREATE INDEX IF NOT EXISTS idx_commission_tx_business ON public.commission_transactions(business_id, status);
CREATE INDEX IF NOT EXISTS idx_commission_tx_collab ON public.commission_transactions(collaborator_id, status);

-- -----------------------------------------------------------------------------
-- 9. SEED INITIAL 5 ONE HUB CATEGORIES & FLAGSHIP HH DENTAL PROVIDER
-- -----------------------------------------------------------------------------
INSERT INTO public.service_categories (id, slug, name, name_vi, short_description, icon_name, cover_image_url, subcategories, sort_order)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'dental-care',
    'Dental Care',
    'Nha khoa & Chăm sóc răng miệng',
    'Chăm sóc răng miệng, nha khoa thẩm mỹ, cấy ghép Implant 3D và đặt lịch khám chuyên khoa.',
    'Stethoscope',
    '/hhdental/hero-implant.webp',
    '["Chăm sóc răng miệng", "Nha khoa thẩm mỹ", "Khám và điều trị", "Đặt lịch nha khoa"]'::jsonb,
    1
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'weight-control',
    'Weight Control',
    'Kiểm soát cân nặng & Dinh dưỡng',
    'Lộ trình kiểm soát cân nặng khoa học, tư vấn dinh dưỡng cá nhân hoá và theo dõi chỉ số cơ thể.',
    'Activity',
    '/hhdental/service-tay-trang.webp',
    '["Kiểm soát cân nặng", "Tư vấn dinh dưỡng", "Chương trình quản lý cân nặng"]'::jsonb,
    2
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'studio',
    'Studio',
    'Phòng thu & Sáng tạo nội dung',
    'Không gian thu âm chuyên nghiệp, sản xuất âm nhạc, podcast và sản xuất nội dung số.',
    'Mic',
    '/hhdental/tech-itero.webp',
    '["Thu âm", "Sản xuất âm nhạc", "Sáng tạo nội dung"]'::jsonb,
    3
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'live-music',
    'Live Music',
    'Acoustic, Cafe & Sự kiện âm nhạc',
    'Trải nghiệm cafe âm nhạc, đêm nhạc acoustic, sự kiện live music và đặt bàn giữ chỗ trước.',
    'Music',
    '/hhdental/tech-ct-cone-beam.webp',
    '["Cafe âm nhạc", "Live music events", "Đặt bàn và trải nghiệm"]'::jsonb,
    4
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'business-training',
    'Business Training',
    'Đào tạo kinh doanh & Kết nối',
    'Chương trình đào tạo thực chiến, workshop chuyên đề, kết nối giao thương và phát triển cộng đồng.',
    'Briefcase',
    '/hhdental/tech-osstem.webp',
    '["Đào tạo kinh doanh", "Workshop", "Kết nối doanh nghiệp", "Phát triển cộng đồng"]'::jsonb,
    5
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.businesses (
  id, slug, name, tagline, description, logo_url, cover_image_url,
  phone, email, website_url, city, address, rating_avg, review_count,
  is_verified, is_featured, status, legacy_crm_mode, metadata
)
VALUES (
  '22222222-2222-4222-8222-222222222201',
  'hh-dental',
  'Nha Khoa HH Dental',
  'Chuyên khoa Răng Hàm Mặt & Nha khoa kỹ thuật số 3D',
  'Đơn vị nha khoa thẩm mỹ và điều trị chuyên sâu tại Quận 10, TP.HCM với hệ thống CT Cone Beam 3D, iTero Element 5D và quy trình vô trùng chuẩn Sở Y Tế (GPHĐ 09252/HCM-GPHĐ).',
  '/hhdental/logo.webp',
  '/hhdental/hero-implant.webp',
  '093 398 9918',
  'nhakhoahhdental@gmail.com',
  'https://hhdental.vn',
  'TP. Hồ Chí Minh',
  '251 Vĩnh Viễn, Phường 4, Quận 10, TP. Hồ Chí Minh',
  4.95,
  128,
  true,
  true,
  'active',
  'hh_dental_customers',
  '{"license": "09252/HCM-GPHĐ", "crmUrl": "https://hh-dental-crm.drminhdat-work.workers.dev/"}'::jsonb
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.business_categories (business_id, category_id, is_primary)
VALUES (
  '22222222-2222-4222-8222-222222222201',
  '11111111-1111-4111-8111-111111111101',
  true
)
ON CONFLICT DO NOTHING;

-- Attach existing unlinked dental services in public.services to Nha Khoa HH Dental safely
UPDATE public.services
SET
  business_id = '22222222-2222-4222-8222-222222222201',
  category_id = '11111111-1111-4111-8111-111111111101'
WHERE business_id IS NULL;

-- Backfill existing active partners into unified collaborators registry safely
INSERT INTO public.collaborators (legacy_partner_id, referral_code, full_name, phone, email, status, bank_name, bank_account_no, bank_account_name)
SELECT
  p.id, p.code, p.name, p.phone, p.email,
  CASE WHEN p.status = 'ACTIVE' THEN 'active' ELSE 'suspended' END,
  p.bank_name, p.bank_account_no, p.bank_account_name
FROM public.partners p
ON CONFLICT (referral_code) DO NOTHING;

INSERT INTO public.commission_rules (id, business_id, name, commission_type, commission_value, is_active)
VALUES (
  '33333333-3333-4333-8333-333333333301',
  '22222222-2222-4222-8222-222222222201',
  'Hoa hồng CTV Nha Khoa HH Dental chuẩn (20%)',
  'percentage',
  20.00,
  true
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.partner_integrations (id, business_id, integration_type, endpoint_url, is_active, config)
VALUES (
  '44444444-4444-4444-8444-444444444401',
  '22222222-2222-4222-8222-222222222201',
  'hh_dental_crm',
  'https://hh-dental-crm.drminhdat-work.workers.dev/',
  true,
  '{"syncTable": "public.customers", "defaultStatus": "lead"}'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 10. SECURITY & TENANT ISOLATION (ROW LEVEL SECURITY POLICIES)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid()
      AND (platform_role IN ('super_admin', 'platform_admin') OR role IN ('super_admin', 'admin'))
  );
$$;

CREATE OR REPLACE FUNCTION public.has_business_access(target_business_id uuid, allowed_roles text[] DEFAULT ARRAY['business_owner', 'business_manager', 'employee'])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_platform_admin()
  OR EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = target_business_id AND b.owner_user_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM public.business_members bm
    WHERE bm.business_id = target_business_id
      AND bm.user_id = auth.uid()
      AND bm.status = 'active'
      AND bm.role = ANY(allowed_roles)
  );
$$;

ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaborator_businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Public Marketplace Read Policies
DROP POLICY IF EXISTS "Public read active categories" ON public.service_categories;
CREATE POLICY "Public read active categories" ON public.service_categories
  FOR SELECT USING (is_active = true OR public.is_platform_admin());

DROP POLICY IF EXISTS "Admins manage categories" ON public.service_categories;
CREATE POLICY "Admins manage categories" ON public.service_categories
  FOR ALL USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Public read active businesses" ON public.businesses;
CREATE POLICY "Public read active businesses" ON public.businesses
  FOR SELECT USING (status = 'active' OR public.has_business_access(id));

DROP POLICY IF EXISTS "Authenticated users create business" ON public.businesses;
CREATE POLICY "Authenticated users create business" ON public.businesses
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND (owner_user_id = auth.uid() OR public.is_platform_admin()));

DROP POLICY IF EXISTS "Owners and managers update own business" ON public.businesses;
CREATE POLICY "Owners and managers update own business" ON public.businesses
  FOR UPDATE USING (public.has_business_access(id, ARRAY['business_owner', 'business_manager']));

DROP POLICY IF EXISTS "Public read business categories" ON public.business_categories;
CREATE POLICY "Public read business categories" ON public.business_categories
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Owners manage business categories" ON public.business_categories;
CREATE POLICY "Owners manage business categories" ON public.business_categories
  FOR ALL USING (public.has_business_access(business_id, ARRAY['business_owner', 'business_manager']));

DROP POLICY IF EXISTS "Public read active locations" ON public.service_locations;
CREATE POLICY "Public read active locations" ON public.service_locations
  FOR SELECT USING (is_active = true OR public.has_business_access(business_id));

DROP POLICY IF EXISTS "Owners manage locations" ON public.service_locations;
CREATE POLICY "Owners manage locations" ON public.service_locations
  FOR ALL USING (public.has_business_access(business_id, ARRAY['business_owner', 'business_manager']));

-- Strict Tenant Isolation for Business Members
DROP POLICY IF EXISTS "Tenant read business members" ON public.business_members;
CREATE POLICY "Tenant read business members" ON public.business_members
  FOR SELECT USING (user_id = auth.uid() OR public.has_business_access(business_id));

DROP POLICY IF EXISTS "Owners manage business members" ON public.business_members;
CREATE POLICY "Owners manage business members" ON public.business_members
  FOR ALL USING (public.has_business_access(business_id, ARRAY['business_owner', 'business_manager']));

-- Strict Tenant & Customer Isolation for Bookings & Commissions
DROP POLICY IF EXISTS "Create bookings public or authenticated" ON public.bookings;
CREATE POLICY "Create bookings public or authenticated" ON public.bookings
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Tenant and owner read bookings" ON public.bookings;
CREATE POLICY "Tenant and owner read bookings" ON public.bookings
  FOR SELECT USING (
    customer_user_id = auth.uid()
    OR public.has_business_access(business_id)
    OR EXISTS (
      SELECT 1 FROM public.collaborators c
      WHERE c.id = bookings.collaborator_id AND c.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Tenant staff update bookings" ON public.bookings;
CREATE POLICY "Tenant staff update bookings" ON public.bookings
  FOR UPDATE USING (public.has_business_access(business_id));

DROP POLICY IF EXISTS "Insert booking items" ON public.booking_items;
CREATE POLICY "Insert booking items" ON public.booking_items
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Tenant read booking items" ON public.booking_items;
CREATE POLICY "Tenant read booking items" ON public.booking_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_items.booking_id
        AND (b.customer_user_id = auth.uid() OR public.has_business_access(b.business_id))
    )
  );

DROP POLICY IF EXISTS "Tenant isolated commission transactions" ON public.commission_transactions;
CREATE POLICY "Tenant isolated commission transactions" ON public.commission_transactions
  FOR SELECT USING (
    public.has_business_access(business_id, ARRAY['business_owner', 'business_manager'])
    OR EXISTS (
      SELECT 1 FROM public.collaborators c
      WHERE c.id = commission_transactions.collaborator_id AND c.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Public read published reviews" ON public.reviews;
CREATE POLICY "Public read published reviews" ON public.reviews
  FOR SELECT USING (is_published = true OR public.has_business_access(business_id));

DROP POLICY IF EXISTS "Customers create reviews" ON public.reviews;
CREATE POLICY "Customers create reviews" ON public.reviews
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public read commission rules for collaborators" ON public.commission_rules;
CREATE POLICY "Public read commission rules for collaborators" ON public.commission_rules
  FOR SELECT USING (is_active = true OR public.has_business_access(business_id));

DROP POLICY IF EXISTS "Owners manage commission rules" ON public.commission_rules;
CREATE POLICY "Owners manage commission rules" ON public.commission_rules
  FOR ALL USING (public.has_business_access(business_id, ARRAY['business_owner', 'business_manager']));

DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
CREATE POLICY "Users read own notifications" ON public.notifications
  FOR SELECT USING (recipient_user_id = auth.uid() OR public.is_platform_admin());

COMMIT;
