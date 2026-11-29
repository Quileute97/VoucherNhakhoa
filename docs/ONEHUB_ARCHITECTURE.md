# ONE HUB – System & Multi-Service Platform Architecture

**Brand:** ONE HUB  
**Main Slogan:** *"Một điểm chạm. Mọi trải nghiệm."*  
**Supporting Message:** *"Khám phá dịch vụ – Kết nối cộng đồng – Đặt lịch dễ dàng."*

---

## 1. Architectural Vision

ONE HUB transforms the single-clinic dental application into a **modular, multi-tenant, multi-category service ecosystem** while treating **Nha Khoa HH Dental** as **Tenant #1 (Flagship Dental Care Provider)**.

```mermaid
flowchart TD
    subgraph Client["ONE HUB Web Platform (React 18 + Vite + Tailwind)"]
        HP["ONE HUB Homepage (/)"]
        EX["Service Discovery (/kham-pha)"]
        BP["Business Profile & BookingWidget (/doanh-nghiep/:slug)"]
        DC["Dental Care Vertical (/nha-khoa & /dat-lich)"]
        VG["QR Voucher Studio (/tao-voucher)"]
        RD["Dental Reception Desk (/le-tan)"]
        BZ["Business Portal (/doi-tac)"]
        CB["Collaborator Hub (/cong-tac-vien)"]
        AD["Admin Console (/quan-tri)"]
    end

    subgraph Core["Modular Domain Layer (src/services/onehubService.js)"]
        IAM["1. Identity & RBAC"]
        CAT["2. Category Engine"]
        TEN["3. Business & Locations"]
        BKG["4. Unified Booking Engine"]
        REF["5. Referral & QR Attribution"]
        COM["6. Commission & Payout Engine"]
        INT["7. Partner CRM Adapter"]
    end

    subgraph DB["Supabase Backend (PostgreSQL + Auth + RLS)"]
        LEG["Existing CRM Tables: partners, customers, services, profiles, audit_logs"]
        EXT["ONE HUB Tables: service_categories, businesses, business_categories, business_members, bookings, booking_items, reviews, referrals, commission_rules, commission_transactions, partner_integrations, notifications"]
    end

    EXTCRM["External HH Dental CRM (Cloudflare Workers)"]

    Client --> Core
    Core --> DB
    INT --> LEG
    LEG <--> EXTCRM
```

---

## 2. The 13 Core Platform Modules

1. **Identity & Access Management (`src/context/OneHubContext.jsx`):**
   - Unified customer/partner authentication backed by Supabase Auth + `public.profiles` + `public.customer_profiles`.
   - 7 standardized RBAC roles: `super_admin`, `platform_admin`, `business_owner`, `business_manager`, `employee`, `collaborator`, `customer` (mapped cleanly alongside legacy `'partner'` and `'frontdesk'`).
2. **Service Category Management:**
   - Data-driven category registry (`service_categories`). Ships with 5 initial verticals:
     1. **Dental Care** (`dental-care`)
     2. **Weight Control** (`weight-control`)
     3. **Studio** (`studio`)
     4. **Live Music** (`live-music`)
     5. **Business Training** (`business-training`)
   - Admins can add new categories (e.g., *Spa & Wellness*, *Legal Consulting*) via data configuration without changing frontend code.
3. **Business Management (Multi-Tenant):**
   - Businesses (`businesses`) have slug URLs, verified status, branding, ratings, and belong to **one or multiple** categories via `business_categories`.
   - Strict tenant isolation via `business_id` and `business_members`.
4. **Service Catalog:**
   - Extends `public.services` so each business manages its own priced offerings, duration, category tag, and active state. Dynamically hydrates HH Dental's live services (`S1`–`S7`) from Supabase.
5. **Booking Management:**
   - Unified `bookings` + `booking_items` lifecycle: `pending` → `confirmed` → `arrived` → `in_progress` → `completed` / `cancelled`.
   - **Dental Care Dual-Write Adapter:** Whenever a booking targets a Dental Care provider integrated with HH Dental CRM, the booking engine executes the proven `createBookingCustomer()` pipeline into `public.customers` (`status = 'lead'`) in addition to creating the unified ONE HUB booking record.
6. **Customer Management:**
   - Single customer identity (`customer_profiles`) across all verticals; business owners only see customers who booked with *their* `business_id`.
7. **Affiliate & Referral Management:**
   - Preserves `?ref=CODE` across URL navigation and `sessionStorage`/`localStorage` attribution window.
   - Collaborators enroll in multiple businesses (`collaborator_businesses`) and generate business-specific or platform-wide QR codes and referral links.
8. **Commission Management:**
   - Configurable `commission_rules` per business and optionally per service (`percentage` or `fixed_amount`, e.g., 20% for HH Dental, 15% for Weight Control, 10% for Studio/Live Music/Business Training).
   - Automatic `commission_transactions` generation when a booking transitions to `completed`.
9. **Payment & Settlement Management:**
   - Tracks booking total value, payment status (`unpaid`, `paid`, `refunded`), and collaborator commission payout lifecycle (`pending`, `approved`, `paid`).
10. **Reviews & Ratings:**
    - Verified customer ratings (1–5 stars) and reviews scoped to `business_id` and `booking_id`.
11. **Notifications:**
    - In-app notification feed (`notifications`) for booking confirmations, referral conversions, and commission approvals.
12. **Analytics & Reporting:**
    - Tenant-isolated KPIs for Business Owners (revenue, conversion rate, top services, referral share) and Platform KPIs for Admins.
13. **Administration:**
    - Category configuration, business verification workflow, RBAC inspection, and security `audit_logs` viewer.

---

## 3. Tenant Isolation & Security Model (Phase 9)

- **Database Enforcement (Supabase RLS):**
  - Helper SQL functions `public.is_platform_admin()`, `public.has_business_access(target_business_id, allowed_roles[])`, and `public.current_collaborator_id()`.
  - `businesses` & `service_categories` & active `services`: Publicly readable (`SELECT`) for marketplace discovery; writable only by authorized `business_owner` / `business_manager` or `platform_admin`.
  - `bookings`, `booking_items`, `commission_transactions`:
    - **Customer** sees only rows where `customer_user_id = auth.uid()`.
    - **Business Member** (`business_owner`, `business_manager`, `employee`) sees only rows where `business_id` matches their active membership in `business_members`.
    - **Collaborator** sees only attributed referral summaries (`collaborator_id` / `partner_id`), **never** private clinical notes or other businesses' unattributed customers.
- **Application-Layer Enforcement:**
  - Every query and state selector in `PartnerDashboard` requires an explicit `activeBusinessId` validated against the signed-in user's `business_members` scope. Switching tenants strictly swaps isolated slices; cross-tenant customer/financial leakage is impossible.
- **Webhook & Integration Security:**
  - `partner_integrations` stores integration type (`supabase_crm_bridge`, `webhook`) and HMAC signing metadata; secrets are never exposed in client bundles.

---

## 4. URL & Routing Map (100% Backward-Compatible)

| Route | Component / View | Purpose | Legacy Compatibility |
| :--- | :--- | :--- | :--- |
| `/` | `OneHubHome` | ONE HUB ecosystem homepage | Replaces root while linking prominently to Dental Care |
| `/kham-pha` | `ExplorePage` | Multi-category service & provider discovery (`?category=...&q=...`) | New |
| `/doanh-nghiep/:slug` | `BusinessProfilePage` | Provider detail, services, reviews & `BookingWidget` | New (`/doanh-nghiep/hh-dental` for HH Dental) |
| `/nha-khoa` | `MainLanding` | Full Nha Khoa HH Dental clinical showcase | Preserves full dental website experience |
| `/dat-lich` | `BookingPage` | Dental & multi-service appointment booking (`?ref=`, `?service=`, `?business=`) | **100% Preserved** (all printed QR vouchers point here!) |
| `/tao-voucher` | `VoucherGenerator` | 4-step CTV QR Voucher studio | **100% Preserved** |
| `/le-tan` (`#crm`) | `ReceptionDesk` | Live HH Dental CRM Reception queue | **100% Preserved** |
| `/doi-tac` | `PartnerDashboard` | Multi-business portal (onboarding, services, bookings, staff, commissions) | New |
| `/cong-tac-vien` | `CollaboratorDashboard` | Unified multi-business collaborator & QR referral hub | New |
| `/quan-tri` | `AdminDashboard` | Platform administration, category manager & audit logs | New |
| `/tai-khoan` | `AccountPage` | Unified login/register, customer bookings & role workspace switcher | New |
