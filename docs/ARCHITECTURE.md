# Room & Hostel Finder — System Architecture

> Phase 2 deliverable. This document is the contract for all subsequent development.
> Stack: Next.js (App Router) · TypeScript · Tailwind CSS · Framer Motion · Supabase PostgreSQL (DB + Auth + Storage) · Vercel.

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          CLIENT (Browser)                        │
│  React Server Components (read)   ·   Client Components (interact)│
└───────────────▲───────────────────────────────▲──────────────────┘
                │ Server Actions (mutations)    │ Route Handlers (REST)
┌───────────────┴───────────────────────────────┴──────────────────┐
│                     NEXT.JS SERVER (Vercel)                      │
│                                                                  │
│  middleware.ts ── coarse auth/role gating (/dashboard /owner /admin) │
│        │                                                         │
│  app/**/page.tsx  ── RSC data reads (no client fetch waterfall)   │
│  app/**/actions.ts ── Server Actions (all writes)                 │
│  app/api/**       ── REST surface (search, uploads, webhooks)    │
│        │                                                         │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────────────┐ │
│  │ validations/ │→ │ lib/services/ │→ │ lib/db/ (typed queries)  │ │
│  │ zod schemas  │  │ business     │  │ no logic, only fetch+map  │ │
│  └─────────────┘  │ logic        │  └────────────┬─────────────┘ │
│                   └──────┬───────┘               │               │
│                 lib/auth (requireUser,           │               │
│                 requireRole, requireOwnership)    │               │
└──────────────────────────┼───────────────────────┼───────────────┘
                           │                       │
              ┌────────────▼──────┐   ┌────────────▼────────────┐
              │  Supabase Postgres │   │  Supabase Storage        │
              │  + Row Level       │   │  bucket: property-images│
              │    Security        │   │  ≤1 MB, ≤6 / property   │
              └────────────────────┘   └─────────────────────────┘
                           │
              ┌────────────▼──────────────────────────┐
              │ External (all free, all fallback-able) │
              │ OpenFreeMap · MapLibre GL · Nominatim  │
              │ Resend (email) · in-app notifications  │
              └────────────────────────────────────────┘
```

### Core principles

1. **Server Components for reads, Server Actions for writes.** No client-side `fetch()` to our own APIs except where a dynamic UX needs it (infinite scroll, live filtering revalidation).
2. **Three authorization layers, always:**
   - `middleware.ts` — redirects unauthenticated/wrong-role users away from protected *route groups* (fast, coarse).
   - `lib/auth/*` guards called inside every Server Action / Route Handler (per-request truth).
   - **PostgreSQL Row Level Security** — the database refuses unauthorized reads/writes even if app code is bypassed.
3. **Business logic lives in `lib/services/`, never in components or in raw SQL.** Components render; actions validate + authorize; services decide; `lib/db` fetches.
4. **Zod schemas are shared** between form (client), Server Action, and Route Handler — one definition of a valid payload.
5. **Every external dependency sits behind an interface with a local fallback.** Hitting a free-tier limit degrades a feature, it never breaks the app.

---

## 2. Database Schema (PostgreSQL / Supabase)

### 2.1 Entity Relationship Diagram

```
profiles ──────────┬──────────────── owner_profiles
 (1:1, role)       │
                   ├──< property_views >── properties
                   ├──< favorites >──────────────│
                   ├──< notifications            │
                   ├──< reports >────────────────│
                   └──< inquiries >──────────────│
                                                 │
   categories <──── properties >──── property_images
                                                 │
                                                 ├──< property_amenities >── amenities
                                                 └──< reviews >
   admin_activity_logs  (actor → profiles)
```

### 2.2 Tables

All tables carry `created_at timestamptz default now()` and, where mutable, `updated_at` (trigger-maintained).

#### `profiles`
Extends Supabase `auth.users`. One row per account.

| column | type | notes |
|---|---|---|
| `id` | uuid PK | `= auth.users.id`, `ON DELETE CASCADE` |
| `role` | `user_role` enum | `seeker \| owner \| admin`, NOT NULL, default `seeker` |
| `full_name` | text | NOT NULL, 2–80 chars |
| `email` | text | NOT NULL, unique, lowercased (mirror of auth email) |
| `phone` | text | nullable |
| `avatar_url` | text | nullable |
| `is_verified` | boolean | default false — set by admin (owner verification) |
| `is_suspended` | boolean | default false |
| `bio` | text | nullable |
| `updated_at` | timestamptz | |

> Trigger: `handle_new_user()` — creates a `profiles` row automatically on `auth.users` insert, so registration can never leave an orphan.

#### `owner_profiles`
Only for `role = 'owner'`.

| column | type | notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid FK → profiles | UNIQUE, cascade delete |
| `business_name` | text | nullable |
| `address` | text | **private**, never returned to public API |
| `id_document_url` | text | nullable, admin-review only |
| `verification_note` | text | admin feedback |
| `verified_at` | timestamptz | nullable |
| `response_rate` | numeric | derived, cached from inquiries |

#### `categories`
Seeded lookup table (keeps Module 9 admin management real).

| column | type |
|---|---|
| `id` | uuid PK |
| `slug` | text UNIQUE — `boys-hostel`, `girls-hostel`, `shared-room`, `private-room`, `apartment`, `flat`, `house`, `guest-house`, `student-accommodation` |
| `name` | text |
| `description` | text |
| `is_active` | boolean |
| `sort_order` | int |

#### `properties`

| column | type | notes |
|---|---|---|
| `id` | uuid PK | |
| `owner_id` | uuid FK → profiles | NOT NULL, `ON DELETE CASCADE` |
| `category_id` | uuid FK → categories | RESTRICT |
| `title` | text | NOT NULL, 5–120 chars |
| `slug` | text | UNIQUE, generated — descriptive SEO URL |
| `description` | text | NOT NULL, 50–5000 chars |
| `city` | text | NOT NULL, indexed |
| `area` / `neighborhood` | text | indexed |
| `address_public` | text | **approximate** display address only |
| `latitude` / `longitude` | numeric(9,6) | rounded to ~100 m before storage |
| `rent_amount` | integer | NOT NULL, monthly in local currency |
| `rent_period` | `rent_period` enum | `monthly \| daily` |
| `deposit` | integer | nullable |
| `total_rooms` | integer | NOT NULL ≥ 1 |
| `available_rooms` | integer | NOT NULL ≤ total_rooms |
| `max_occupants` | integer | |
| `gender_preference` | `gender_pref` enum | `any \| male \| female` |
| `is_furnished` | boolean | default false |
| `status` | `property_status` enum | `draft \| pending \| approved \| rejected \| archived` |
| `is_featured` | boolean | admin-controlled |
| `rejection_reason` | text | nullable |
| `rules` | text[] | rules & regulations |
| `total_views` | integer | denormalized counter |
| `published_at` | timestamptz | |
| `created_at`, `updated_at` | timestamptz | |

**Status workflow:** owner creates → `pending` → admin `approved` (public) / `rejected` (with reason, owner can edit + resubmit) / `archived`. Only `approved` rows appear in public search.

#### `property_images`

| column | type | notes |
|---|---|---|
| `id` | uuid PK | |
| `property_id` | uuid FK → properties | CASCADE |
| `storage_path` | text | Supabase Storage object path |
| `public_url` | text | |
| `alt_text` | text | accessibility / SEO |
| `sort_order` | int | 0 = cover |
| `is_cover` | boolean | |

Enforced cap of **6 images/property** in the service layer (free-tier storage budget).

#### `amenities`
Seeded (wifi, parking, laundry, kitchen, attached-bathroom, cctv, backup-power, study-desk, meal-availability, gym, ac, heater, water-filter, security-guard, garden, elevator, balcony, pet-allowed…).

| column | type |
|---|---|
| `id` uuid PK · `slug` text UNIQUE · `name` text · `icon` text (Lucide name) · `group` text · `is_active` boolean |

#### `property_amenities`
Composite PK `(property_id, amenity_id)`, both FK with CASCADE.

#### `inquiries` (booking request system)

| column | type | notes |
|---|---|---|
| `id` | uuid PK | |
| `property_id` | uuid FK → properties | CASCADE |
| `seeker_id` | uuid FK → profiles | CASCADE |
| `message` | text | 10–1000 chars |
| `move_in_date` | date | |
| `occupants` | integer ≥ 1 | |
| `status` | `inquiry_status` enum | `pending \| accepted \| rejected \| cancelled \| completed` |
| `owner_response` | text | nullable |
| `responded_at` | timestamptz | |
| `created_at` | timestamptz | |

**Duplicate prevention — partial unique index:**
```sql
create unique index uniq_active_inquiry
  on inquiries (property_id, seeker_id)
  where status in ('pending','accepted');
```
Enforced by Postgres itself; the service layer turns the violation into a friendly message.

#### `favorites`
PK `(user_id, property_id)`; both FKs CASCADE.

#### `recently_viewed`

| column | type |
|---|---|
| `id` uuid PK · `user_id` FK · `property_id` FK · `viewed_at` timestamptz |

Kept to the 20 most recent per user (pruned on insert) — stays inside the 500 MB budget.

#### `property_views`
Aggregation source for owner stats: `property_id`, `viewer_id` (nullable for anonymous), `viewed_on date`. Deduplicated per user per property per day.

#### `notifications`

| column | type |
|---|---|
| `id` uuid PK · `user_id` FK · `type` `notification_type` enum · `title` text · `body` text · `link` text · `is_read` boolean default false · `created_at` |

Types: `inquiry_received, inquiry_accepted, inquiry_rejected, inquiry_cancelled, property_approved, property_rejected, property_reported, owner_verified, availability_updated, account_suspended`.

#### `reports`

| column | type |
|---|---|
| `id` uuid PK · `property_id` FK · `reporter_id` FK · `reason` `report_reason` enum (`fake_listing, misleading_info, scam, already_rented, inappropriate, other`) · `details` text · `status` `open \| reviewing \| resolved \| dismissed` · `resolved_by` FK nullable · `resolution_note` text |

#### `reviews`
`property_id`, `reviewer_id`, `rating` 1–5, `comment`, `status` (`pending/approved/hidden`), unique per (property, reviewer).

#### `admin_activity_logs`
`actor_id`, `action` (text), `entity_type`, `entity_id`, `metadata jsonb`, `created_at`. Every admin mutation writes one row.

### 2.3 Indexes (match Module 2 query patterns)

```sql
create index idx_props_public      on properties (status, city) where status = 'approved';
create index idx_props_category    on properties (category_id, status);
create index idx_props_rent       on properties (rent_amount);
create index idx_props_city_rent  on properties (lower(city), rent_amount) where status='approved';
create index idx_props_published  on properties (published_at desc) where status='approved';
create index idx_props_views      on properties (total_views desc)   where status='approved';
create index idx_props_location   on properties (latitude, longitude);
create index idx_props_fulltext   on properties using gin (
  to_tsvector('english', title || ' ' || description || ' ' || coalesce(area,'') || ' ' || city));
create index idx_props_owner      on properties (owner_id, status);
create index idx_inq_seeker       on inquiries (seeker_id, status, created_at desc);
create index idx_inq_owner        on inquiries (property_id, status, created_at desc);
create index idx_notif_user       on notifications (user_id, is_read, created_at desc);
create index idx_fav_user         on favorites (user_id, created_at desc);
create index idx_views_prop_date  on property_views (property_id, viewed_on);
create index idx_reports_status   on reports (status, created_at desc);
```

### 2.4 Row Level Security (policy matrix)

| table | public (anon) | authenticated (own rows) | owner | admin |
|---|---|---|---|---|
| `profiles` | select `is_suspended=false` | select/update **own** | select own | select/update all |
| `properties` | select `status='approved'` | — | full CRUD **own** (only via service checks) | full CRUD all |
| `property_images` | select where property approved | — | CRUD on own property's images | full |
| `amenities`, `categories` | select `is_active` | select | select | full |
| `inquiries` | **none** | insert (as seeker, status=pending); select/cancel own | select/accept/reject on own properties' inquiries | full |
| `favorites` | none | full own | — | full |
| `notifications` | none | select/update own | select own | full |
| `reports` | none | insert + select own | select reports on own properties | full |
| `reviews` | select `status='approved'` | insert/select own | select on own properties | full |
| `property_views` | insert | insert/select own | select on own properties | full |
| `admin_activity_logs` | none | none | none | insert/select |
| `recently_viewed` | none | full own | own | full |

> Policy rule: **ownership is derived from `auth.uid()`**, never from a client-supplied `owner_id`.

---

## 3. Authorization Model

### 3.1 Roles
`seeker` · `owner` · `admin` — stored in `profiles.role`, immutable from the client (the `role` column is not updatable by non-admin policies).

### 3.2 Guard helpers — `lib/auth/guards.ts`

```ts
requireUser()        // throws AUTH_ERROR if no session
requireRole('admin') // requireUser + role check + is_suspended check
requireOwnership(propertyId) // property.owner_id === session.user.id
requirePropertyAccess(propertyId, { allow: ['owner','admin'] })
```
Every Server Action starts with one of these. **`middleware.ts` only redirects; it never grants.**

### 3.3 Route protection map

| route group | allowed |
|---|---|
| `(public)/**` | anyone |
| `(auth)/login`, `register`, `forgot-password` | guest only (redirect if logged in) |
| `(dashboard)/**` — seeker | `seeker`, `admin` |
| `(owner)/**` | `owner`, `admin` |
| `(admin)/**` | `admin` |

---

## 4. Route Map

```
app/
├─ (public)/
│  ├─ page.tsx                          Landing (Module 1)
│  ├─ properties/
│  │  ├─ page.tsx                       Search + filters (Module 2)
│  │  └─ [slug]/page.tsx                Property details (Module 4)
│  ├─ compare/page.tsx                  Compare up to 3
│  ├─ about, contact, how-it-works, terms, privacy
├─ (auth)/login | register | forgot-password | reset-password | confirm
├─ (dashboard)/dashboard/               Seeker (Module 6)
│  ├─ page.tsx            overview
│  ├─ profile | settings
│  ├─ favorites | recently-viewed
│  ├─ inquiries | inquiries/[id]
├─ (owner)/owner/
│  ├─ page.tsx            overview + stats
│  ├─ properties | properties/new | properties/[id]/edit
│  ├─ inquiries | availability | performance | settings
├─ (admin)/admin/
│  ├─ page.tsx            platform statistics
│  ├─ users | owners | properties | reports | categories
│  ├─ inquiries | featured | logs
├─ api/
│  ├─ search/route.ts                     GET, cacheable, filtered property search
│  ├─ properties/[id]/view/route.ts       POST view tracking (rate-limited)
│  ├─ upload/route.ts                     POST image upload (validated, owner-only)
│  ├─ geocode/route.ts                    GET Nominatim proxy (cached, ≤1/s)
│  ├─ notifications/route.ts              GET unread count / mark read
│  ├─ health/route.ts                     deployment/keep-alive check
├─ sitemap.ts · robots.ts · opengraph-image.tsx
├─ layout.tsx  ·  globals.css  ·  not-found.tsx  ·  error.tsx
```

### Dynamic metadata (SEO)
- `/properties/[slug]` → `generateMetadata()` with title, description, OG image, `Property` JSON-LD.
- Landing → canonical + `ItemList` structured data for featured properties.
- `sitemap.ts` generated from approved properties.

---

## 5. Server Actions & API Surface

### 5.1 Server Actions (all mutations)

| area | actions | guard |
|---|---|---|
| Auth | `register`, `login`, `logout`, `resetPassword`, `updatePassword` | public / self |
| Profile | `updateProfile`, `completeOwnerProfile`, `uploadAvatar` | self |
| Properties | `createProperty`, `updateProperty`, `deleteProperty`, `submitForApproval`, `updateAvailability` | owner (+ownership) |
| Images | `addPropertyImages`, `deletePropertyImage`, `reorderPropertyImages` | owner (+ownership) |
| Inquiries | `createInquiry`, `cancelInquiry`, `respondToInquiry` (accept/reject), `markCompleted` | seeker/owner per action |
| Favorites | `toggleFavorite`, `removeFavorite` | self |
| Reports | `createReport` | authenticated |
| Reviews | `createReview`, `deleteReview` | authenticated |
| Admin | `approveProperty`, `rejectProperty`, `deleteProperty`, `setFeatured`, `verifyOwner`, `suspendUser`, `reactivateUser`, `manageCategory`, `resolveReport`, `updateInquiryStatus` | **admin only** |
| Notifications | `markRead`, `markAllRead` | self |

Every action returns a discriminated result:
```ts
type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string; fieldErrors?: Record<string,string> }
```
No thrown raw errors to the client; unknown errors are logged server-side and returned as a generic message.

### 5.2 REST Route Handlers

| endpoint | method | purpose |
|---|---|---|
| `GET /api/search` | GET | Multi-filter search + sort + pagination (used by the search page and the map view) |
| `POST /api/properties/:id/view` | POST | Throttled view increment |
| `POST /api/upload` | POST | Multipart image upload, size/type validated, max 6/property |
| `GET /api/geocode` | GET | Nominatim proxy, server-side cache, 1 req/s throttle |
| `GET /api/notifications` | GET | Polling endpoint for unread badge |
| `POST/DELETE /api/favorites/:id` | | Client-side optimistic favorite toggle |
| `GET /api/health` | GET | Keep-alive/monitoring probe |

**Search parameters:** `city, area, category, minRent, maxRent, occupants, furnished, gender, roomsAvailable, amenities[], sort(lowest_price|highest_price|recent|most_viewed), page, perPage(12)`.

---

## 6. Integrations (free-tier, with fallbacks)

| need | primary | free limit | fallback |
|---|---|---|---|
| DB | Supabase PostgreSQL | 500 MB, 2 projects | seed/reset script keeps demo under budget |
| Auth | Supabase Auth (email+password, email confirm) | 50k MAU | — |
| Storage | Supabase Storage bucket `property-images` | 1 GB, 50 MB/file | client-side compress to ≤1 MB, ≤6 images; placeholder image component if upload fails |
| Maps | MapLibre GL + OpenFreeMap vector tiles | free public instance | Google Maps embed for the selected location if the interactive map cannot load. Hostel addresses remain available in the list. |
| Geocoding | Nominatim (server-side only, cached in DB, ≤1 req/s) | public policy | manual lat/lng or city-centroid fallback |
| Email | Resend | 3,000/mo, 100/day | `notify()` always writes the DB notification **first**, email second; failure is logged, never surfaced as an error |
| Icons | Lucide React | MIT | — |
| Charts | Recharts | MIT | — |
| Deploy | Vercel Hobby | free | — |

**Usage policies enforced in code:**
- No Nominatim call from the browser. All geocoding goes through `/api/geocode` with a per-IP throttle and a persistent DB cache.
- OSM tile usage keeps a normal demo volume; attribution rendered on every map.
- Resend sends only transactional mail; no marketing.

**Free-tier risk register**

| risk | impact | mitigation |
|---|---|---|
| Supabase pauses project after 7 days idle | demo fails at viva | `npm run db:keepalive` + `/api/health` probe; README "Demo Day Checklist" |
| 1 GB storage exhausted | uploads fail | compression + cap + admin storage stats panel |
| 500 MB DB full | all writes fail | seed/reset script; admin dashboard shows DB usage estimate |
| Resend daily quota hit | no email | in-app notifications remain authoritative |
| OSM tiles rate-limited | map blank | list-first layout; map is an enhancement, never the only way to see location |
| Vercel cold starts | slow first hit | `revalidate` on search pages, ISR for property details |

---

## 7. Folder Structure

```
room-hostel-finder/
├─ app/                      # routes only — no business logic
├─ components/
│  ├─ ui/                    # Button, Input, Badge, Modal, DataTable, …
│  ├─ layout/                # Navbar, Sidebar, Footer, MobileNav, ThemeToggle
│  └─ shared/                # Breadcrumbs, EmptyState, ConfirmDialog, Pagination
├─ features/
│  ├─ auth/  ├─ properties/  ├─ search/  ├─ inquiries/  ├─ favorites/
│  ├─ notifications/  ├─ owner-dashboard/  ├─ admin-dashboard/  └─ reports/
├─ lib/
│  ├─ db/                    # supabase client factories + typed queries
│  ├─ auth/                  # guards, session helpers, middleware logic
│  ├─ services/              # business logic (property.service, inquiry.service, …)
│  ├─ utils/                 # cn(), formatters, slugify, debounce
│  └─ config/                # site config, constants, enums
├─ hooks/                    # useDebounce, useMediaQuery, useUnsavedChanges
├─ types/                    # database.types.ts, dto.ts, api.ts
├─ validations/              # zod schemas (shared client/server)
├─ services/                 # email/ (resend wrapper), geo/ (nominatim)
├─ public/                   # fonts, logo, fallback images, og-image
├─ supabase/
│  ├─ migrations/            # 0001_init.sql, 0002_rls.sql, 0003_indexes.sql
│  ├─ seed.ts                # realistic demo data (clearly marked)
│  └─ config.toml
└─ docs/                     # ARCHITECTURE.md, SETUP.md, API.md, CHECKLIST.md
```

---

## 8. Build Order & Acceptance Criteria

| # | Module | Done when |
|---|---|---|
| 0 | Foundation | `npm run dev` boots, design tokens, UI kit, layouts, theme toggle, fonts |
| 1 | Auth + DB | register/login/logout/reset work; RLS live; role guard throws on bypass |
| 2 | Landing | renders from DB seed; search bar submits real query |
| 3 | Property detail | real record, gallery, map, metadata, view counter increments |
| 4 | Search | all filters hit DB simultaneously; sort + pagination + empty + loading + clear work |
| 5 | Owner dashboard | create/edit/delete property, image upload, availability, stats from real rows |
| 6 | Seeker dashboard | profile, favorites, recently viewed, inquiries, cancel |
| 7 | Inquiries | full workflow, duplicate rejected by DB index, notifications written |
| 8 | Notifications | created on events, unread badge, mark read |
| 9 | Admin | approve/reject/verify/suspend/report/category/log — all write to DB |
| 10 | Extras | comparison (≤3), reporting, verified badges, SEO, responsive + dark mode QA |
| 11 | Testing | scripted checklist executed and logged |
| 12 | Deployment | Vercel live, env template, README, troubleshooting |

---

## 9. Security Checklist (applies to every module)

- [ ] Server-side auth check in **every** action/route handler
- [ ] Role checked server-side; client role claim ignored
- [ ] Ownership verified against DB record, never against request body
- [ ] Zod validation on every input (client + server)
- [ ] Passwords handled by Supabase Auth only (bcrypt/argon2) — never stored by app code
- [ ] `.env.local` only; service-role key never imported client-side (enforced via `server-only` import)
- [ ] Upload: MIME + extension + size (≤1 MB) + count validated server-side; random object names; no path traversal
- [ ] Rate limiting on: auth attempts, inquiry creation, geocode, view tracking
- [ ] Errors: generic message to user, structured log server-side
- [ ] XSS: no `dangerouslySetInnerHTML` on user content
- [ ] CSRF: Server Actions token model + same-origin checks
- [ ] Admin endpoints double-guarded (middleware + action guard)
- [ ] Private data (owner address, id documents, emails) excluded from public serializers
