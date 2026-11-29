# ONE HUB – Non-Destructive Database & Platform Migration Plan

## 1. Guiding Principles

1. **Zero Destructive DDL:** No `DROP TABLE`, `TRUNCATE`, `DROP COLUMN`, or breaking constraints on `partners`, `customers`, `services`, `profiles`, or `audit_logs`.
2. **Idempotent Execution:** Every statement in `supabase/migrations/20261129000000_onehub_ecosystem.sql` uses `IF NOT EXISTS`, `ON CONFLICT DO NOTHING`, and `CREATE OR REPLACE` so it can be safely re-run in staging or production.
3. **Live Continuity for HH Dental CRM:** External CRM (`https://hh-dental-crm.drminhdat-work.workers.dev/`) continues reading/writing `partners`, `customers`, `services`, `profiles`, and `audit_logs` with 0 schema breakage.
4. **Hybrid Progressive Rollout:** The ONE HUB web app works immediately before AND after the SQL migration is executed in Supabase SQL Editor.

---

## 2. Entity Mapping (Existing vs. Extended vs. New)

| Logical Entity (Phase 4) | Implementation Strategy | Primary Key | Notes |
| :--- | :--- | :--- | :--- |
| `service_categories` | **New Table** | `id UUID` | Seeded with 5 initial categories (`dental-care`, `weight-control`, `studio`, `live-music`, `business-training`) |
| `businesses` | **New Table** | `id UUID` | Multi-tenant provider registry; seeded with **Nha Khoa HH Dental** as Flagship Verified Provider |
| `business_categories` | **New Junction Table** | `(business_id, category_id)` | Enables M:N relationship (one business in multiple categories; one category with multiple businesses) |
| `business_members` | **New Table** | `id UUID` | Tenant RBAC (`business_owner`, `business_manager`, `employee`) |
| `services` | **Extend Existing `public.services`** | `id UUID` | Preserves `code`, `name`, `default_price`, `active`; adds nullable `business_id`, `category_id`, `description`, `duration_minutes`, `image_url` |
| `service_locations` | **New Table** | `id UUID` | Branch addresses, operating hours & coordinates per business |
| `customer_profiles` | **New Table** | `id UUID` | Unified customer account linked to `auth.users(id)` |
| `bookings` | **New Table** | `id UUID` | Cross-vertical booking header; links optional `legacy_customer_id → public.customers(id)` and `partner_id → public.partners(id)` |
| `booking_items` | **New Table** | `id UUID` | Line items linking `booking_id` to `services(id)` with quantity & unit price |
| `reviews` | **New Table** | `id UUID` | Verified 1–5 star ratings & customer feedback per business |
| `collaborators` | **New Extension Table + Existing `public.partners`** | `id UUID` | Links unified collaborator accounts (`user_id`) to legacy `partners(id)` & multi-business enrollments (`collaborator_businesses`) |
| `referrals` | **New Table** | `id UUID` | Tracks click/QR scan → booking attribution across businesses |
| `commission_rules` | **New Table** | `id UUID` | Configurable percentage or fixed commission per business and per service |
| `commission_transactions` | **New Table** | `id UUID` | Immutable ledger calculated when bookings reach `completed` |
| `partner_integrations` | **New Table** | `id UUID` | External CRM sync / signed webhook configs (configured for HH Dental CRM) |
| `notifications` | **New Table** | `id UUID` | Scoped alerts for customers, business teams, and collaborators |

---

## 3. Step-by-Step Rollout Procedure

### Step 1: Pre-Migration Verification
- Run `node test-e2e.mjs` to confirm baseline dental referral lookup (`P102`) and booking insertion into `public.customers` pass 100%.

### Step 2: Apply Backward-Compatible SQL Migration (When Ready)
1. Open the **Supabase Dashboard → SQL Editor** for project `cbumyrnukqqznfizcgwi`.
2. Paste and execute [`supabase/migrations/20261129000000_onehub_ecosystem.sql`](../supabase/migrations/20261129000000_onehub_ecosystem.sql).
3. Verify:
   - Existing rows in `partners`, `customers`, `services`, `profiles`, `audit_logs` have identical counts before and after execution.
   - Existing `services` (`S1`–`S7`) are linked to the seeded `Nha Khoa HH Dental` business record without altering `code`, `name`, or `default_price`.
   - RLS policies are enabled on all newly created multi-tenant tables.

### Step 3: Post-Migration & Regression Validation
- Run `npm test` (`node tests/onehub.test.mjs` + `node test-e2e.mjs`) to verify:
  - Dental Care booking journey writes to `public.customers` and preserves `?ref=P102`.
  - Multi-category discovery, multi-business registration, collaborator multi-business QR generation, commission calculations, and strict tenant isolation all pass.

---

## 4. Rollback Plan

Because existing tables are only extended with nullable columns (`ADD COLUMN IF NOT EXISTS`) and no existing triggers or constraints are modified:
- Existing HH Dental CRM operations require **zero rollback** even if ONE HUB tables are unused.
- If needed, new ONE HUB tables can be disabled or dropped independently without touching `partners`, `customers`, `services`, `profiles`, or `audit_logs`.
