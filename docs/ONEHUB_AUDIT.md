# ONE HUB – Phase 1 Codebase & Database Audit Report

**Audit Date:** 2026-11-29  
**Repository:** `https://github.com/Quileute97/VoucherNhakhoa.git`  
**Connected CRM:** `https://hh-dental-crm.drminhdat-work.workers.dev/`  
**Supabase Instance:** `https://cbumyrnukqqznfizcgwi.supabase.co`

---

## 1. Executive Summary

The existing repository is a production React 18 + Vite 6 + Tailwind CSS 3 application serving **Nha Khoa HH Dental**, tightly integrated with a live Supabase PostgreSQL backend shared with the external **HH Dental CRM** (`hh-dental-crm`).

A non-destructive, read-only inspection of both the frontend codebase and the live Supabase REST schema confirmed **five active production tables** (`partners`, `customers`, `services`, `profiles`, `audit_logs`). All existing dental workflows—QR voucher generation, referral attribution (`?ref=`), online appointment booking, and reception queue management—are operational and verified via `test-e2e.mjs`.

---

## 2. Frontend & Infrastructure Inventory

| Layer | Current Stack / Implementation | Audit Status | Reuse Strategy for ONE HUB |
| :--- | :--- | :--- | :--- |
| **Framework & Bundler** | React `18.3.1`, Vite `6.1.0` (`type: "module"`) | Healthy, builds cleanly | **Reuse 100%** |
| **Styling & Tokens** | Tailwind CSS `3.4.17`, CSS variables in `src/index.css`, `Plus Jakarta Sans` + `JetBrains Mono` | Clean token system | **Extend** with ONE HUB monochrome minimalist tokens while keeping medical teal accent for Dental Care vertical |
| **Routing** | Lightweight History API + query/hash router in `src/App.jsx` (`/`, `/dat-lich`, `/tao-voucher`, `/le-tan`) | Simple, zero-dependency | **Extend** into a full path + query router preserving all legacy URLs and adding ONE HUB routes (`/kham-pha`, `/doanh-nghiep/:slug`, `/nha-khoa`, `/doi-tac`, `/cong-tac-vien`, `/quan-tri`, `/tai-khoan`) |
| **QR & Media Tools** | `qrcode.react` (`^4.2.0`), `html-to-image` (`^1.11.11`), `canvas-confetti` | Production-proven | **Reuse 100%** for multi-business collaborator QR links, check-in passes, and 4K voucher export |
| **Icons** | `lucide-react` (`^0.468.0`) | Tree-shakable | **Reuse 100%** across all 5 service verticals |

---

## 3. Live Supabase Database Schema Audit (Read-Only)

Read-only inspection against `https://cbumyrnukqqznfizcgwi.supabase.co` identified the following **existing tables**:

### 3.1. `public.partners` (Existing Collaborator / Affiliate Registry)
- **Columns:** `id` (UUID PK), `code` (TEXT unique, e.g. `P102`, `REF-CSG6J9`), `name` (TEXT), `title` (TEXT), `phone` (TEXT), `email` (TEXT), `parent_id` (UUID self-FK), `depth` (INTEGER), `status` (TEXT, e.g. `'ACTIVE'`), `bank_name` (TEXT), `bank_account_no` (TEXT), `bank_account_name` (TEXT), `joined_at` (TIMESTAMPTZ), `created_at` (TIMESTAMPTZ).
- **Role in CRM:** Stores verified collaborators/affiliates and multi-tier referral hierarchy (`parent_id`, `depth`).
- **Decision:** **PRESERVE & REUSE.** Do **not** create a conflicting duplicate collaborator table. Link ONE HUB's `collaborator_memberships` / `collaborators` profile extension directly to `public.partners(id)` and `auth.users(id)`.

### 3.2. `public.customers` (Existing Dental Leads & Appointment Queue)
- **Columns:** `id` (UUID PK), `code` (TEXT, e.g. `KH-2026-xxxx`), `name` (TEXT), `phone` (TEXT), `owner_partner_id` (UUID FK → `partners.id`, **NOT NULL**), `referrer_customer_id` (UUID nullable), `depth` (INTEGER), `treatment` (TEXT), `status` (TEXT: `'lead'`, `'arrived'`, `'treating'`, `'completed'`), `created_at` (TIMESTAMPTZ).
- **Constraint Note:** `owner_partner_id` is `NOT NULL`. Direct bookings without a `?ref=` code fall back to the active root founder partner (`depth = 0`).
- **Decision:** **PRESERVE 100%.** All Dental Care bookings placed through ONE HUB continue inserting into `public.customers` (`status = 'lead'`) so external HH Dental CRM and `/le-tan` work with zero disruption.

### 3.3. `public.services` (Existing Service Catalog)
- **Columns:** `id` (UUID PK), `code` (TEXT: `S1`–`S7`), `name` (TEXT), `default_price` (NUMERIC), `active` (BOOLEAN).
- **Live Data:** Contains 7 active dental services (Straumann Implant, Invisalign, Zoom WhiteSpeed, Piezotome Wisdom Tooth Extraction, Ceramic Braces, etc.).
- **Decision:** **EXTEND NON-DESTRUCTIVELY.** Rather than creating a duplicate `services` table, add nullable multi-tenant columns (`business_id`, `category_id`, `description`, `duration_minutes`, `image_url`, `sort_order`) via `ALTER TABLE public.services ADD COLUMN IF NOT EXISTS ...`.

### 3.4. `public.profiles` (Existing IAM Role Mapping)
- **Columns:** `user_id` (UUID PK → `auth.users`), `role` (TEXT: `'partner'`, `'frontdesk'`), `partner_id` (UUID FK → `partners.id`), `full_name` (TEXT), `created_at` (TIMESTAMPTZ).
- **Decision:** **EXTEND NON-DESTRUCTIVELY** with nullable columns (`platform_role`, `phone`, `avatar_url`, `updated_at`) while keeping `'partner'` and `'frontdesk'` intact.

### 3.5. `public.audit_logs` (Existing Security & Activity Trail)
- **Columns:** `id` (UUID PK), `action` (TEXT), `entity` (TEXT), `payload` (JSONB), `actor` (TEXT/UUID), `created_at` (TIMESTAMPTZ).
- **Decision:** **REUSE 100%** for platform security auditing (bookings, role changes, business onboarding, commission approvals).

### 3.6. Tables Not Yet Present in Remote Schema
The following multi-service entities do not yet exist in `public` and will be created via backward-compatible migrations:
- `service_categories`
- `businesses`
- `business_categories`
- `business_members`
- `service_locations`
- `customer_profiles`
- `bookings`
- `booking_items`
- `reviews`
- `collaborators` (unified cross-business profile linked optionally to `partners.id`)
- `collaborator_businesses` (many-to-many collaborator ↔ business enrollment)
- `referrals`
- `commission_rules`
- `commission_transactions`
- `partner_integrations`
- `notifications`

---

## 4. Existing Modules & Reusability Matrix

| Existing File / Module | Functionality | Action in ONE HUB |
| :--- | :--- | :--- |
| `src/lib/supabase.js` | `verifyPartner`, `createBookingCustomer`, `fetchReceptionWaitingList`, `updateCustomerStatus` | **Preserve 100% of exports** so existing components and E2E scripts never break |
| `src/components/Website/*` | Full HH Dental medical landing page (`Navbar`, `Hero`, `Services`, `Technology`, `ProcessAndStories`, `Footer`) | **Preserve intact** as the dedicated Dental Care showcase (`/nha-khoa`) |
| `src/components/BookingPage.jsx` | Custom Select, 6-row Custom DatePicker, `?ref=` attribution, Partner ID privacy (`#P102`), QR Check-in pass | **Preserve `/dat-lich` route & UX**, extend to support `?business=` & multi-service attribution while syncing Dental Care to `customers` |
| `src/components/VoucherGenerator.jsx` & `HumanCard.jsx` | 4-step CTV Voucher builder, 5 swatches, 4K PNG export, QR encoding `/dat-lich?ref=...` | **Preserve 100% at `/tao-voucher`** and link from Collaborator Dashboard |
| `src/components/Reception/ReceptionDesk.jsx` | Live CRM reception queue (`lead` → `arrived` → `treating` → `completed`) | **Preserve 100% at `/le-tan`** |
| `Payment Integrations` | Not yet implemented (offline clinic settlement + bank transfer details on `partners`) | **Add `Payment & Commission Ledger` module** supporting settlement tracking & payout status |
| `Storage & Webhooks` | Static `/public/hhdental/*.webp` assets; external Cloudflare Worker CRM | **Add `partner_integrations`** config + signed webhook dispatch contract for external CRMs |

---

## 5. Risks & Guardrails Identified

1. **Zero Data Loss Rule:** Never run `DROP`, `TRUNCATE`, or `ALTER COLUMN ... SET NOT NULL` on existing production tables (`partners`, `customers`, `services`, `profiles`, `audit_logs`).
2. **Service-Role Key Security:** `SUPABASE_SERVICE_ROLE_KEY` must **never** be bundled in `VITE_*` client variables. All client access uses `VITE_SUPABASE_ANON_KEY` governed by Supabase Row Level Security (RLS).
3. **Collaborator Privacy Constraint:** Existing rule requires displaying only Partner ID/Code (`#P102`, `#REF-...`) on public vouchers and customer booking screens—never exposing the collaborator's personal full name publicly.
4. **Progressive Schema Rollout:** Because remote DDL execution requires database owner privileges in Supabase SQL Editor, the frontend data layer must detect whether new tables are migrated yet and seamlessly operate in hybrid mode (live Supabase for `partners`/`customers`/`services`/`profiles`/`audit_logs` + schema-compatible persistence fallback for new multi-tenant tables until DDL is applied).
