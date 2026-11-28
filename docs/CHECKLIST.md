# Room & Hostel Finder — Progress Checklist

> Updated as each module completes. Nothing is marked done unless it has been tested.

## ✅ Phase 1 — Requirements & Discovery
- [x] Project understanding confirmed
- [x] Free-tier services researched and verified (Supabase, Resend, Cloudinary, OSM/Nominatim, Vercel, Recharts)
- [x] Free-tier limitations documented (`docs/ARCHITECTURE.md` §6)
- [x] Design discovery questions asked and answered
- [x] Design system locked (modern marketplace, Inter + serif display, top nav + dashboard sidebar, combo cards, search hero, 6px radius, light + dark)

## ✅ Phase 2 — Architecture
- [x] High-level architecture (`docs/ARCHITECTURE.md` §1)
- [x] Database schema + ERD + indexes + RLS matrix (§2)
- [x] Authorization model (§3)
- [x] Route map (§4)
- [x] Server Actions / API surface (§5)
- [x] Integration plan with fallbacks (§6)
- [x] Folder structure (§7)
- [x] Build order + acceptance criteria (§8)
- [x] Security checklist (§9)
- [ ] **User signs up for Supabase** and provides env values

## ✅ Phase 3 — Foundation (build passes: 41 routes)
- [x] Next.js 16.4 + TypeScript + Tailwind v4 scaffold (App Router, Turbopack)
- [x] Design tokens (light/dark CSS variables), Inter + Instrument Serif, 6px radius
- [x] UI component library: button, field (input/textarea/select/label), badge + status
      badges, card, dialog, tabs, pagination, dropdown, loading/skeleton, empty-state,
      callout, avatar, reveal, checkbox/radio cards, toaster (sonner)
- [x] Layouts: public navbar (streamed auth), mobile sheet nav, footer, logo wordmark
- [x] Dashboard shell: sticky sidebar (≥lg) + slide-over drawer (<lg), 3 role configs
- [x] Theme toggle (system/light/dark, no-flash hydration)
- [x] `proxy.ts` — Layer 1 session refresh + optimistic role redirects (Next 16 convention)
- [x] Supabase client factories (browser / request-scoped server / service-role admin)
- [x] Guard layer: `getSession`, `requireUser`, `requireRole`, `requirePropertyOwner`,
      layout guards with post-login return path
- [x] Auth flows: register, login, logout, forgot password, reset password,
      email-verify screen, suspended-account handling
- [x] `.env.example` template + `.gitignore` exception for it
- [x] Verified in browser: home (light + dark), login page, `/dashboard` and `/admin`
      bounce to `/login?next=…`, zero console errors
- [ ] **Migrations, seed data and RLS policies** — blocked until Supabase account exists

## ⬜ Phase 4 — Core Development
- [ ] M1 Public landing page
- [ ] M2 Advanced property search (filters, sort, pagination, empty/loading states)
- [ ] M3 Property listings + categories
- [ ] M4 Property details (gallery, map, owner, rules, similar, report, SEO)
- [ ] M5 Owner dashboard (stats, CRUD, images, availability, performance)
- [ ] M6 Seeker dashboard (profile, favorites, inquiries, recently viewed)
- [ ] M7 Booking inquiry workflow (5 statuses, duplicate prevention)
- [ ] M8 Favorites
- [ ] M9 Admin dashboard (stats, tables, approve/reject/verify/suspend, logs)
- [ ] M10 Internal notification system

## ⬜ Phase 5 — API Integrations
- [ ] MapLibre GL + OpenFreeMap + `/api/geocode` cache
- [ ] Supabase Storage image pipeline (validate, compress, upload, delete)
- [ ] Resend emails + DB-notification fallback
- [ ] Recharts statistics panels

## ⬜ Phase 6 — Testing (log results)
- [ ] Registration / login / logout / password reset
- [ ] Role enforcement attempts (seeker → /admin, owner → /admin) blocked server-side
- [ ] Property create / edit / delete / submit for approval
- [ ] Image upload validation (oversized, wrong type, >6 limit)
- [ ] Search: single + multi filter, sort options, pagination, clear
- [ ] Inquiry: create, duplicate blocked, accept, reject, cancel, completed
- [ ] Favorites toggle + persistence
- [ ] Admin approve / reject / verify / suspend / report resolution
- [ ] Notifications created + read state
- [ ] Responsive: 360px / 768px / 1024px / 1440px
- [ ] Dark mode on all key pages
- [ ] API error handling + rate limits
- [ ] `prefers-reduced-motion` respected

## ⬜ Phase 7 — Deployment
- [ ] `.env.example` template
- [ ] Database setup + migration instructions
- [ ] Seed data instructions
- [ ] Vercel deployment guide
- [ ] README (features, architecture, screenshots, troubleshooting)
- [ ] Demo Day checklist (un-pause Supabase, verify env, seed)
