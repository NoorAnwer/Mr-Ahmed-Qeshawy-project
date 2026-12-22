# Qeshawy — مختبر النمو الحديث | Special Course Academy

**Qeshawy — Modern Growth Lab (مختبر النمو الحديث)** is a full-stack, Arabic-first RTL (`dir="rtl"`) educational academy, growth-marketing interactive laboratory, consulting portal, and real-time CMS/CRM Admin Dashboard built for **Eng. Ahmed Omar Qeshawy (م. أحمد عمر القيشاوي)** serving learners, media buyers, and businesses across **Cairo, Riyadh, Dubai, and MENA**.

The platform combines a high-craft public landing & learning experience with a 12-workspace Admin Studio (`/admin`) backed by **Firebase Authentication**, **Cloud Firestore** with hardened RBAC security rules, and an **Express.js** backend for OAuth 2.0 social analytics, live YouTube Data API v3 metrics, media uploads, and privacy-safe traffic attribution.

---

## Table of Contents

1. [Brand Identity & Design System](#1-brand-identity--design-system)
2. [Technology Stack & Architecture](#2-technology-stack--architecture)
3. [Public Website — Section-by-Section Guide](#3-public-website--section-by-section-guide)
4. [Interactive Growth Lab Tools & Calculators](#4-interactive-growth-lab-tools--calculators)
5. [Modals, Checkout, Consulting & Trainee Portal](#5-modals-checkout-consulting--trainee-portal)
6. [Admin Dashboard (`/admin`) — Complete 12-Workspace Guide](#6-admin-dashboard-admin--complete-12-workspace-guide)
7. [Backend Express Server & API Reference](#7-backend-express-server--api-reference)
8. [Firebase Firestore Schema & RBAC Security Rules](#8-firebase-firestore-schema--rbac-security-rules)
9. [Complete Project Directory & File Map](#9-complete-project-directory--file-map)
10. [Environment Variables, Scripts & Unit Tests](#10-environment-variables-scripts--unit-tests)

---

## 1. Brand Identity & Design System

- **Direction & Localization:** Full Arabic RTL (`<html lang="ar" dir="rtl">`) across layouts, grids, navigation, carousels, and modals. Numeric readouts, currencies, metrics, enrollment codes, and formulas remain LTR (`dir="ltr"`, `font-variant-numeric: tabular-nums`, `.font-mono-num`).
- **Locked Brand Wordmarks:** All **`AHMED QESHAWY`** and **`QESHAWY`** brand headings across the hero section (base layer, cursor ink-spotlight layer, preloader splash SVG, 3D hero book back cover), navbar, and scroll-hero HUD headers are locked to exact cyan **`#029CE2`** in both Light and Dark modes.
- **Dynamic Brand Accent System:**
  - Default **Primary Accent:** `#029CE2` (Qeshawy Cyan) — propagated via `--accent-primary` / `--accent-primary-effective` / `--accent-primary-rgb`.
  - Default **Secondary Accent:** `#38BDF8` (Sky Highlight) — propagated via `--accent-secondary` / `--accent-secondary-effective` / `--accent-secondary-rgb`.
  - **Light Mode Surface:** `#F8FAFC` canvas with `#0F172A` primary ink and `#475569` secondary ink.
  - **Dark Mode Surface:** `#090F1D` / `#0F172A` deep navy canvas with `#F8FAFC` primary ink and `#94A3B8` muted ink, persisted in `localStorage` (`qeshawy_site_theme`) with zero-flash inline bootstrap in `index.html`.
- **Typography:**
  - Arabic headings, copy, buttons, and UI labels: **`IBM Plex Sans Arabic`**
  - Display Latin wordmarks: **`Inter`** (`900`) & **`Urbanist`**
  - Numbers, KPIs, prices, codes, and telemetry: **`IBM Plex Mono`**
- **Glassmorphism & Motion Shaders:**
  - **Public Post-Hero Surface:** Powered by a sticky WebGL2 **`AnimatedGradient`** (`src/components/ui/AnimatedGradient.tsx`) paired with `.qeshawy-glass-panel` glassmorphic cards featuring `backdrop-filter`, refractive depth shadows, subtle specular rims, and flow motion.
  - **Admin Dashboard Surface:** Powered by a WebGL2 **`LiquidMetal`** shader background (`src/components/ui/LiquidMetal.tsx`) tuned to brand colors, with graceful CSS fallback when WebGL2 is unavailable or `prefers-reduced-motion` is enabled.
  - **Clean Backdrop Discipline:** Technical background grid lines have been removed across website panels for an unobstructed glassmorphic presentation.

---

## 2. Technology Stack & Architecture

| Layer | Technologies |
| --- | --- |
| **Frontend Framework** | React 19, TypeScript, Vite 8 |
| **Styling & UI** | Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React icons |
| **Animation & Shaders** | Framer Motion (`framer-motion`), GSAP (`gsap`), `@paper-design/shaders-react`, custom WebGL2 shaders (`AnimatedGradient`, `LiquidMetal`) |
| **Charts & Exports** | Recharts (`recharts`), jsPDF (`jspdf`), SVG/PNG/CSV export utilities |
| **Backend Runtime** | Node.js + Express (`server.ts`), `cookie-parser`, `dotenv`, `tsx` |
| **Database & Auth** | Firebase Authentication (Google/Gmail OAuth + Email/Password) & Cloud Firestore (`ai-studio-qeshawyspecialco-cda11c90-ca57-47fd-8fd4-55bc69ef9286`) |
| **Testing & Quality** | Node native test runner (`node:test` + `node:assert/strict` via `tsx --test`), TypeScript strict check (`tsc --noEmit`), Firebase Security Rules ESLint plugin |

### Routing & State Architecture

- **SPA Routes** (handled in `src/App.tsx` via History API):
  - `/` — Public Website (Arabic RTL)
  - `/admin` — Admin Dashboard & CMS Studio (LTR engineering console with Arabic CMS editing)
- **Global CMS Context (`src/context/SiteContentContext.tsx`):**
  - Hydrates all 9 CMS sections (`general`, `media`, `pricing`, `courses`, `videos`, `social`, `proof`, `marketing`, `diploma`) in real time from Firestore `siteSections/*`, falling back seamlessly to rich seeded defaults (`src/lib/siteContent.ts`, `src/data/smartMarketerDiploma.ts`, `src/types/pricing.ts`).
  - Manages Firebase Auth session (`user`, `isAdmin`, `authReady`), Google Sign-In, Email/Password Sign-In, Sign-Out, section publishing, and section reset.
  - Applies dynamic website brand palette tokens (`applyWebsitePaletteToDocument`) immediately whenever `general.sitePalette` changes.

---

## 3. Public Website — Section-by-Section Guide

Rendered top-to-bottom inside `src/App.tsx`:

### 3.1 Scroll-Scrubbed Motion Hero (`src/components/QeshawyScrollHero.tsx`)
- Multi-stage sticky scroll experience (`620svh`–`780svh`) featuring a scroll-scrubbed Growth Lab canvas (or optional uploaded studio video from the CMS), persistent HUD header with `#029CE2` **`QESHAWY`** brand mark, live scroll percentage readout, `"تخطي للمحتوى"` quick skip button, and automatic reduced-motion fallback view.

### 3.2 Editorial Hero, Navbar, 3D Interactive Playbook & Animated KPI Strip (`src/components/EliasHero.tsx`, `src/components/HeroAndKpi.tsx`)
- **Intro Preloader (`InkSplash`):** Optional SVG reveal displaying `AHMED QESHAWY` in `#029CE2` cyan (click or press any key to dismiss immediately).
- **Hero Navbar (`HeroNavbar`):** Centered `#029CE2` **`QESHAWY`** wordmark, 4 balanced section links (`البرامج`, `الحاسبة والأدوات`, `النتائج`, `الأسعار`), live cohort status (`الدفعة التطبيقية 2026 · القاهرة · الرياض · دبي`), Light/Dark theme switch (`ThemeSwitchButton`), Trainee Portal trigger (`بوابة المتدرب`), Admin Dashboard trigger (`لوحة الإدارة`), primary CTA, and collapsible mobile navigation drawer. *(Also supported by standalone `src/components/Navbar.tsx`.)*
- **Display Hero Title & Portrait:** Monumental **`AHMED QESHAWY`** headline in `#029CE2` cyan with interactive cursor spotlight ink layer (also locked to `#029CE2`), studio portrait, editorial headline/subcopy, and VSL video lecture trigger.
- **Interactive 3D Playbook (`BookFullscreenModal.tsx` + `src/lib/book3d.ts`):** Draggable/mouse-tiltable 3D course book preview with front cover, inner page, spine, back hardcover (`QESHAWY` in `#029CE2`), playbook switcher, and fullscreen zoomable inspection modal.
- **Scroll-Triggered KPI Counter Cards (`MotionPrimitives.tsx` + `src/lib/kpiCountUp.ts`):** Smooth eased count-up animations triggered on viewport entry via IntersectionObserver with stagger timing and settle glow (`500+` trainees, `50+` restructured companies, `30%` cost reduction, `50K+` TEDx views).
- **Regional Trust Strip & Audience Segment Router (`HeroRegionalTrustStrip.tsx`, `RegionalTrustBadges.tsx`):** Live clocks and business-hours indicators for Cairo (EET), Riyadh (AST), and Dubai (GST), continuous marquee, and interactive audience segment selector (Beginner/Student, Media Buyer, Founder/PMO, Executive) that routes directly to the recommended program or consultation.

### 3.3 Dedicated Student Reviews Carousel (`src/components/StudentReviewsCarousel.tsx` + `src/lib/studentReviews.ts`)
- Positioned prominently right after the Hero & KPI section (`#student-reviews`) with a direct link in the footer.
- **Verified Rating Summary Header:** Aggregate star rating (`4.9 / 5`), verified enrollment count, and live slide counter (`01 / 07`).
- **Program Track Filters:** Filter reviews dynamically across `جميع التقييمات`, `دبلومة المسوق الذكي`, `التسويق بالأداء`, and `الاستشارات والـ PMO`.
- **Review Cards:** Glassmorphic responsive grid (3 cards on desktop, 2 on tablet, 1 on mobile) featuring:
  - Gold 5-star rating display (`StarRatingDisplay`) + numeric score (`5.0` / `4.0`).
  - **Verified Enrollment Badge (`تسجيل موثّق`)** with check badge icon and tooltip showing the verified enrollment ID.
  - Program label & verified business outcome metric (e.g., `4.3x ROAS`, `-31% CPA`, `+64% Scale`).
  - Reviewer initials avatar, name, role, city, cohort label, and audit code (`ID: QSH-2026-XXXX`).
- **Controls & Accessibility:** RTL Previous/Next buttons, Auto-Play Pause/Resume toggle (automatically pauses on hover, focus, or `prefers-reduced-motion`), pagination dots, keyboard arrow support, and horizontal RTL pointer-swipe gesture support.
- Automatically merges CMS-published testimonials (`content.proof.testimonials`) with the verified reviews dataset.

### 3.4 Value Proposition, Programs & Paid Courses (`src/components/UspAndPrograms.tsx`, `src/components/PaidCoursesSection.tsx`)
- Category-filterable catalog of programs, toolkits, and workshops highlighting recommended tracks based on the user's selected audience segment.
- Paid course showcase with regional currency conversion (`USD`, `EGP`, `SAR`, `AED`), curriculum previews, and direct checkout / WhatsApp enrollment triggers.

### 3.5 Smart Marketer Diploma V1.0 (`src/components/SmartMarketerDiplomaSection.tsx`, `src/data/smartMarketerDiploma.ts`)
- Full interactive syllabus for **دبلومة المسوق الذكي (Smart Marketer Diploma V1.0)** seeded with **10 modules and 107 lessons**, total learning hours, applied case studies, **QESH methodology**, 4-axis graduation rubric, and execution roadmap.
- **Live Cohort Schedule (`CohortScheduleWidget.tsx` + `src/lib/cohortSchedule.ts`):** Real-time countdown timer to next cohort start, timezone-adjusted session schedules (Cairo / Riyadh / Dubai), and remaining seat tracking.
- **Course Completion Certificate Preview & Generator (`CertificateGeneratorWidget.tsx` + `src/lib/certificateGenerator.ts`):** Deterministic serial numbers, QR verification matrix, score validation, and exportable PDF, PNG, SVG, and HTML certificates.

### 3.6 Analytics, Process & Graduate Testimonials (`src/components/AnalyticsAndProcess.tsx`, `src/components/GraduateTestimonialsSection.tsx`, `src/components/GraduateVideoReviewModal.tsx`)
- Step-by-step applied learning process and measurement methodology.
- Filterable graduate directory by city (Cairo, Riyadh, Dubai), star rating, and video-review availability, with an embedded video review modal.

### 3.7 Case Studies, Media Library / Reels & Career Story (`src/components/ProofAndTimeline.tsx`, `src/components/MediaVideosReelsSection.tsx`, `src/components/FullScreenScrollFX.tsx`)
- Sticky-header verified case studies (`#results`) detailing Before vs. After outcomes (`-35% CAC`, `30%` cost savings).
- Free & Paid video lectures and short-form Reels gallery (`MediaVideosReelsSection.tsx` + `src/lib/mediaLibrary.ts`) with platform detection (YouTube, Instagram, TikTok, Vimeo, uploaded MP4/WebM).
- Sticky-stacking executive voices (`#testimonials`), academic & PMI credentials (`#about`), TEDx/speaking highlights, and full-screen scroll career timeline (`2010–2026`).

### 3.8 Water-Glass 3D Pricing, Searchable FAQ & Ridgeline Footer (`src/components/QeshawyPricing.tsx`, `src/components/PricingFaqFooter.tsx`, `src/components/RidgelineDitherFooter.tsx`)
- **Custom Water-Glass Pricing (`QeshawyPricing.tsx` + `src/types/pricing.ts`):**
  - 100% Arabic RTL dark-slate (`#0F172A`) contrast band with ambient emerald (`#10B981`) and sky (`#0EA5E9`) light orbs (zero stock-photo dependencies; optional studio photo URL configurable from Admin).
  - Interactive **SVG Water-Glass Refraction filter** (`feTurbulence` + `feDisplacementMap`), smooth **3D pointer tilt** (configurable `0°–24°`), animated **odometer digits** (`tabular-nums`, LTR), and **One-Time Payment vs. 3-Installments** toggle with dynamic discount percentage badge (`وفر حتى X%`).
  - Backed live by the Admin Dashboard Pricing tab (`starter`, `diploma` Popular, `live`, plus any custom plans).
- **Real-Time FAQ Search (`#faq`):** Instant Arabic keyword filtering across FAQs with match count, clear button, and zero-result fallback CTA.
- **Newsletter & Ridgeline Dither Footer:** Live Cairo/Riyadh/Dubai clocks strip, validated weekly newsletter signup, social channel links, navigation columns (including `#student-reviews` and `/admin`), and floating WhatsApp PMO consultation button.

### 3.9 SEO & Schema.org Structured Data (`src/components/SeoStructuredData.tsx` + `src/lib/seoSchema.ts`)
- Dual static (`index.html`) and dynamic (`SeoStructuredData.tsx`) JSON-LD graphs publishing `EducationalOrganization`, `Person`, `FAQPage`, and currency-aware `Course` / `Offer` structured data with XSS-safe serialization.

---

## 4. Interactive Growth Lab Tools & Calculators

Mounted inside `src/components/InteractiveToolsWorkbench.tsx` (`#tools-lab`):

1. **Media Buyer ROAS, CAC & Break-Even Calculator (`src/lib/growthLabTools.ts`):** Computes Break-Even ROAS, POAS, ACoS, CPA headroom, Target Cost Cap, EPC, Max CPC, net profit per order, and automated scale/fix verdicts.
2. **Dynamic ROI & Ad-Spend Simulator (`src/components/RoiSimulationPanel.tsx` + `src/lib/roiSimulator.ts`):** Interactive budget scaling simulator modeling diminishing returns, creative refresh lift, marginal ROAS sweet spot, and WhatsApp summary sharing.
3. **Multi-Channel Meta & TikTok Attribution Simulator (`src/components/MultiChannelAttributionPanel.tsx` + `src/lib/multiChannelAttribution.ts`):** Models cross-channel overlap deduplication, shifts revenue credit across 5 attribution models (Last-Click, First-Click, Linear, Time-Decay, Data-Driven), and recommends optimal Meta/TikTok budget splits.
4. **Budget Scenario Comparison & Export (`src/components/ScenarioComparisonPanel.tsx` + `src/lib/scenarioComparisonPdf.ts`):** Side-by-side comparison of ad-spend scenarios with formula-safe CSV export and branded PDF generation.
5. **Regional Currency Converter (`src/components/RegionalCurrencyBar.tsx` + `src/lib/currencyConverter.ts`):** Real-time switching across `USD`, `EGP`, `SAR`, and `AED` with timezone detection, installment math, and region-ranked payment gateways (Visa/Mastercard, Apple Pay, Mada, Tabby, InstaPay, Vodafone Cash, Fawry).

---

## 5. Modals, Checkout, Consulting & Trainee Portal

- **Checkout Modal (`src/components/Modals.tsx`):** Full order intake form with currency selection, local/regional payment methods, live **Discount Code validation & Affiliate attribution** (`src/lib/marketingAffiliate.ts`), automatic UTM/traffic channel capture (`src/lib/tracking.ts`), printable receipt generation (`QSH-...`), direct write-only submission to Firestore `/orders/{orderId}`, and instant WhatsApp activation link.
- **Corporate PMO & 1:1 Consulting Modal (`src/components/Modals.tsx`):** Captures company, city (`cairo`, `riyadh`, `dubai`, `other`), service type, phone, notes, and UTM parameters, saving leads directly to Firestore `/consultLeads/{refId}` (`QSH-CNS-...`).
- **VSL Video Modal (`src/components/Modals.tsx`):** Embedded training introduction video with direct enrollment CTA.
- **Student / Trainee Login & Portal Modal (`src/components/StudentDashboardModal.tsx`, `src/components/AuthSplitCard.tsx`):**
  - Split-screen glassmorphic auth card with `@paper-design/shaders-react` `GrainGradient` visual showcase.
  - Supports **Firebase Google / Gmail Sign-In** (`signInWithPopup`) as well as Email/Password sign-in & sign-up with field-level validation (`src/lib/adminLoginUtils.ts`).
  - Authenticated trainees view their enrolled curriculum progress, download templates, access quick links to pricing/courses, and admins can jump directly to `/admin`.

---

## 6. Admin Dashboard (`/admin`) — Complete 12-Workspace Guide

Implemented primarily in `src/components/CorbelAdminDashboard.tsx` with modular workspace panels.

### 6.1 Authentication, RBAC & Read-Only Preview (`src/components/AdminSmokeyLogin.tsx`)
- Branded split-screen login page (`AuthSplitCard` + `GrainGradient` shader) supporting:
  - **Sign in with Gmail / Google** (`Firebase Auth`)
  - **Email & Password Sign-In**
  - **Read-Only Preview Mode (`معاينة بوضع القراءة`)** so reviewers can inspect all 12 workspaces, live previews, and local drafts safely; publishing mutations to Firestore strictly require a verified admin account (`nooranwer212@gmail.com` or an entry in `/admins/{uid}`).

### 6.2 Dashboard Shell & Navigation
- **Background:** WebGL2 `LiquidMetal` shader canvas tailored to Qeshawy brand colors.
- **Chrome:** Left vertical icon dock (desktop), top horizontal pill navigation bar, Light/Dark theme toggle, notification bell, quick `"Live Website"` return button, and mobile collapsible `"More"` sheet.
- **Live Brand Sync:** Editing colors in the Brand Color Scheme Customizer immediately updates CSS variables across both the Admin Dashboard (`.cb` root) and the public site (`:root`).

### 6.3 All 12 Admin Workspaces

| # | View ID | Panel / Module | Capabilities |
| --- | --- | --- | --- |
| 1 | `dashboard` | Executive Analytics (`CorbelAdminDashboard.tsx`, `YouTubeLivePanel.tsx`, `AnalyticsReportModal.tsx`, `CertificateGeneratorWidget.tsx`) | Multi-metric KPI cards, interactive Recharts time-series & channel breakdown charts, date-range filtering (`7d`/`30d`/`90d`), one-click chart exports (PNG/SVG/CSV), Executive PDF Analytics Report builder, live YouTube Data API v3 channel dashboard, and Certificate Generator studio. |
| 2 | `diploma` | Smart Marketer Diploma CMS (`AdminDiplomaPanel.tsx`) | Full CRUD management of all 10 modules and 107 lessons, duration/part/case/QESH metadata editing, search & filtering, drag/button reordering, URL sanitization, formula-safe CSV export, and Firestore publishing to `siteSections/diploma`. |
| 3 | `marketing` | Affiliates, Discounts & Traffic (`AdminMarketingPanel.tsx`) | Create & manage affiliate marketers (Arabic/Latin slugify, unique referral links), create/toggle discount codes (percentage, expiry, course scope, max uses, price floor), and inspect real-time visitor traffic attribution (`Google Ads`, `SEO`, `Affiliate`, `Social`, `Direct`) from `/api/marketing/traffic`. |
| 4 | `crm` | Orders & Consulting Leads CRM (`AdminCrmPanel.tsx`) | Real-time Firestore tables for `/orders` and `/consultLeads`; triage statuses (`new`, `contacted`, `paid`/`qualified`/`closed`, `archived`), add private admin notes, launch pre-filled WhatsApp follow-ups, filter by status/channel/affiliate, and export CSVs. |
| 5 | `courses` | Courses & Playbooks CMS (`AdminPaidCoursesPanel.tsx`) | Manage paid courses, pricing USD/local display, syllabus highlights, badges, checkout URLs, and the 3D Hero Playbooks (`siteSections/courses`). |
| 6 | `pricing` | Pricing & Plans (`AdminPricingPanel.tsx`) | Full visual editor for `QeshawyPricing.tsx`: eyebrow/title/description, currency (`$`/`EGP`/`SAR`), default payment mode (`دفع مرة واحدة` vs `تقسيط 3 دفعات`), water-glass refraction toggle, 3D tilt angle slider (`0°–24°`), WhatsApp/enterprise URL, optional backdrop image, add/delete plans, radio-style `"الأكثر طلباً"` (Popular) switch, live savings `%` preview, and feature bullet reordering (`siteSections/pricing`). |
| 7 | `media` | Media & Upload Studio (`CorbelAdminDashboard.tsx`) | Direct file uploads (`POST /api/media/upload`) for studio videos (MP4/WebM/MOV up to 25MB) and images (PNG/JPG/WebP up to 6MB), hero portrait/video URLs, and alt-text configuration (`siteSections/media`). |
| 8 | `videos` | Videos & Reels Library (`AdminMediaVideosPanel.tsx`) | Manage Free vs. Paid training videos, YouTube channel URL, and short-form Reels (TikTok/Instagram/YouTube Shorts) with automatic platform detection (`siteSections/videos`). |
| 9 | `social` | Social OAuth & Live Analytics (`CorbelAdminDashboard.tsx`, `YouTubeLivePanel.tsx`) | Connect/disconnect 5 platforms (**YouTube**, **Meta**, **LinkedIn**, **TikTok**, **Snapchat**) via popup OAuth 2.0 (`/api/social/auth-url`), view live followers/views/engagement from `/api/social/analytics` & `/api/youtube/live`, and archive snapshots to Firestore `/socialSnapshots/{platformId}`. |
| 10 | `site` | Site Info & Editorial CMS (`CorbelAdminDashboard.tsx`) | 5 structured sub-tabs (`general`, `about`, `cases`, `testimonials`, `faqs`) controlling hero copy, contact email/WhatsApp, academic credentials, career timeline, verified case studies, testimonials, and FAQs (`siteSections/general`, `siteSections/proof`). |
| 11 | `colors` | Brand Color Scheme Customizer (`AdminColorSchemeCustomizer.tsx`, `src/lib/siteThemePalette.ts`) | Dynamic Primary & Secondary brand color pickers, HEX inputs, curated swatch palettes, 6 one-click presets (`Qeshawy Cyan`, `Growth Emerald`, `Royal Indigo`, etc.), WCAG contrast ratio badges (On Light & On Dark), hover/canvas fine-tuning, Swap Accents, Reset Default, Live Light/Dark Website Preview card, and live publishing to Firestore `siteSections/general`. |
| 12 | `settings` | System Settings & Security (`CorbelAdminDashboard.tsx`) | Embedded Brand Color Scheme Customizer, per-section reset-to-defaults tools, Firestore RBAC status diagnostics, and Admin session management. |

---

## 7. Backend Express Server & API Reference

Entry point: `server.ts` (runs on port `3000`; mounts Vite middlewares in dev and serves `dist/` SPA in production).

| Method & Route | Purpose & Security Controls |
| --- | --- |
| `GET /api/social/status` | Returns OAuth configuration status, missing environment variables, connection state, and redirect URI for all 5 social platforms + `YOUTUBE_API_KEY` status. |
| `GET /api/youtube/live` | Fetches live YouTube Data API v3 channel stats and recent videos (`?handle=@qeshawy&maxVideos=8&days=30`) using either OAuth token or server-side `YOUTUBE_API_KEY`. Validates handle/ID format strictly. |
| `GET /api/social/auth-url` | Mints a provider OAuth 2.0 authorize URL (`?provider=youtube\|meta\|linkedin\|tiktok\|snapchat`) with a browser-bound `HttpOnly`, `Secure`, `SameSite=None` CSRF state nonce cookie (`10m` TTL). |
| `GET /auth/callback` | Unified OAuth callback (with/without trailing slash); validates CSRF state nonce, exchanges code for access/refresh tokens server-side, stores session cookie (`7d` TTL), and returns safe postMessage HTML to close the popup. |
| `GET /api/social/analytics` | Aggregates live analytics across all connected OAuth social accounts (and API-key YouTube fallback). |
| `POST /api/social/disconnect` | Revokes/clears a single provider token from the server session store. Protected by `Origin` validation. |
| `POST /api/media/upload` | Raw binary upload endpoint accepting `video/mp4`, `video/webm`, `video/quicktime` (max `25MB`) and `image/png`, `image/jpeg`, `image/webp` (max `6MB`). Enforces Origin checks, MIME allowlist, crypto-random filenames, and path-traversal guards; stores in `public/uploads/` served at `/uploads/*` with `X-Content-Type-Options: nosniff`. |
| `POST /api/marketing/track-visit` | Privacy-safe visit & affiliate click counter (`google_ads`, `seo`, `affiliate`, `social`, `direct`) persisted via `server/marketingTraffic.ts`. Origin-validated. |
| `GET /api/marketing/traffic` | Returns aggregated channel totals, daily time-series (`?days=7..90`), and per-affiliate click metrics for the Admin Marketing panel. |

---

## 8. Firebase Firestore Schema & RBAC Security Rules

Defined in `firebase-blueprint.json` and enforced strictly by `firestore.rules` (global default-deny `match /{document=**} { allow read, write: if false; }`):

| Collection | Access Policy | Purpose |
| --- | --- | --- |
| `/siteSections/{sectionId}` | **Public Read** (`get`/`list` for allowed IDs only); **Verified Admin Write** | Stores the 9 live CMS documents: `general`, `media`, `pricing`, `courses`, `videos`, `social`, `proof`, `marketing`, `diploma`. Enforces server timestamp (`request.time`), `updatedBy == request.auth.uid`, and schema keys. |
| `/admins/{uid}` | **Self or Verified Admin Read**; **Verified Admin Write** | Directory of authorized administrator UIDs (`role == 'admin'`), paired with the bootstrapped admin email (`nooranwer212@gmail.com`). |
| `/socialSnapshots/{platformId}` | **Verified Admin Only** (Read & Write) | Stores archived live social analytics snapshots (`youtube`, `meta`, `linkedin`, `tiktok`, `snapchat`) with strict numeric bounds (`engagementRate` 0–100). |
| `/orders/{orderId}` | **Public Write-Only Create** (`status == 'new'`, `adminNotes == ''`, `updatedBy == ''`); **Verified Admin Read/Update/Delete** | Stores checkout orders (`QSH-...`), local currency totals, payment method, UTM tags, discount codes, and affiliate attribution. Admin updates are restricted strictly to `status`, `adminNotes`, `updatedAt`, and `updatedBy`. |
| `/consultLeads/{refId}` | **Public Write-Only Create** (`status == 'new'`, `adminNotes == ''`, `updatedBy == ''`); **Verified Admin Read/Update/Delete** | Stores corporate PMO & 1:1 consulting inquiries (`QSH-CNS-...`) with city, company, service type, and triage status (`new`, `contacted`, `qualified`, `closed`, `archived`). |

---

## 9. Complete Project Directory & File Map

```text
.
├── index.html                           # RTL HTML entry, fonts, static Schema.org JSON-LD, zero-flash theme script
├── metadata.json                        # App metadata & capabilities
├── package.json                         # Scripts & dependencies
├── server.ts                            # Express full-stack server (OAuth, YouTube live, uploads, traffic, Vite/SPA)
├── vite.config.ts                       # Vite + React + Tailwind v4 configuration
├── firestore.rules                      # Hardened Firestore RBAC & schema validation rules
├── firebase-blueprint.json              # Canonical Firestore entity & collection blueprints
├── firebase-applet-config.json          # Provisioned Firebase client configuration
├── .env.example                         # Server-side secret template (no secrets committed)
│
├── server/                              # Backend modules
│   ├── socialOAuth.ts                   # 5-platform OAuth 2.0 state/CSRF, token exchange & live analytics fetchers
│   ├── youtubeApi.ts                    # YouTube Data API v3 channel & video statistics client
│   └── marketingTraffic.ts              # Privacy-safe visitor & affiliate click persistence
│
└── src/
    ├── main.tsx                         # React root mount
    ├── App.tsx                          # Main router (/ and /admin), site shell, modals & section assembly
    ├── index.css                        # Tailwind v4 entry, CSS custom properties, dark mode & glassmorphism system
    │
    ├── context/
    │   └── SiteContentContext.tsx       # Firestore CMS real-time hydration, Firebase Auth & admin RBAC state
    │
    ├── data/
    │   └── smartMarketerDiploma.ts      # Seeded Smart Marketer Diploma V1.0 (10 modules, 107 lessons, QESH, rubric)
    │
    ├── types/
    │   └── pricing.ts                   # QeshawyPricing schema, default plans, savings math & checkout route builder
    │
    ├── components/
    │   ├── ui/
    │   │   ├── AnimatedGradient.tsx     # WebGL2 animated gradient background for public website
    │   │   └── LiquidMetal.tsx          # WebGL2 liquid metal background for Admin Dashboard
    │   │
    │   ├── QeshawyScrollHero.tsx        # Scroll-scrubbed motion hero + sticky showcase
    │   ├── EliasHero.tsx                # Editorial hero, navbar, InkSplash, 3D book & cyan AHMED QESHAWY display
    │   ├── Navbar.tsx                   # Standalone responsive RTL navbar
    │   ├── HeroAndKpi.tsx               # Hero wrapper, marquee, scroll-triggered KPIs & segment router
    │   ├── HeroRegionalTrustStrip.tsx   # Live Cairo/Riyadh/Dubai clocks & trust strip
    │   ├── RegionalTrustBadges.tsx      # Regional presence badges
    │   ├── BookFullscreenModal.tsx      # Fullscreen interactive 3D playbook viewer
    │   ├── StudentReviewsCarousel.tsx   # Dedicated homepage student reviews carousel + StudentReviewsSection
    │   ├── InteractiveToolsWorkbench.tsx# Growth Lab workbench container & ROAS/CAC calculator
    │   ├── RoiSimulationPanel.tsx       # Dynamic ROI & ad-spend scaling simulator
    │   ├── MultiChannelAttributionPanel.tsx # Meta & TikTok 5-model attribution simulator
    │   ├── ScenarioComparisonPanel.tsx  # Side-by-side budget scenario comparison & CSV/PDF export
    │   ├── RegionalCurrencyBar.tsx      # Multi-currency switcher (USD/EGP/SAR/AED)
    │   ├── UspAndPrograms.tsx           # Programs & USP showcase
    │   ├── PaidCoursesSection.tsx       # Paid courses cards & regional pricing
    │   ├── SmartMarketerDiplomaSection.tsx # Interactive 10-module / 107-lesson diploma syllabus
    │   ├── CohortScheduleWidget.tsx     # Live cohort countdown & timezone schedule
    │   ├── CertificateGeneratorWidget.tsx # Certificate preview & PDF/PNG/SVG/HTML generator
    │   ├── AnalyticsAndProcess.tsx      # Growth methodology & analytics section
    │   ├── GraduateTestimonialsSection.tsx # Filterable graduate testimonials grid
    │   ├── GraduateVideoReviewModal.tsx # Video testimonial player modal
    │   ├── ProofAndTimeline.tsx         # Verified case studies, executive voices, credentials & story timeline
    │   ├── MediaVideosReelsSection.tsx  # Free/paid lectures & Reels showcase
    │   ├── FullScreenScrollFX.tsx       # Full-screen scroll narrative timeline (2010–2026)
    │   ├── QeshawyPricing.tsx           # Water-glass refraction & 3D-tilt RTL pricing section
    │   ├── PricingFaqFooter.tsx         # Pricing host, real-time FAQ search, newsletter & WhatsApp CTA
    │   ├── RidgelineDitherFooter.tsx    # Custom interactive dithered footer
    │   ├── Modals.tsx                   # CheckoutModal, ConsultModal & VslModal
    │   ├── StudentDashboardModal.tsx    # Trainee portal & Gmail/Email login modal
    │   ├── AuthSplitCard.tsx            # Shared split-screen auth UI with GrainGradient shader
    │   ├── ThemeSwitchButton.tsx        # Nav & floating Light/Dark theme toggle
    │   ├── MotionPrimitives.tsx         # BlurFadeIn, CountUpKPI & SafeImage primitives
    │   ├── SeoStructuredData.tsx        # Runtime Schema.org JSON-LD injector
    │   │
    │   ├── CorbelAdminDashboard.tsx     # Main 12-workspace Admin Dashboard shell
    │   ├── AdminSmokeyLogin.tsx         # Admin Gmail/Email login & Read-Only Preview gate
    │   ├── AdminColorSchemeCustomizer.tsx # Primary/Secondary brand color customizer with live preview & WCAG checks
    │   ├── AdminPricingPanel.tsx        # Pricing plans, payment mode, tilt & refraction CMS editor
    │   ├── AdminDiplomaPanel.tsx        # Smart Marketer Diploma 10-module / 107-lesson CMS editor
    │   ├── AdminPaidCoursesPanel.tsx    # Paid courses CMS editor
    │   ├── AdminMarketingPanel.tsx      # Affiliates, discount codes & visitor traffic analytics panel
    │   ├── AdminCrmPanel.tsx            # Orders & consulting leads CRM triage panel
    │   ├── AdminMediaVideosPanel.tsx    # Videos & Reels library CMS editor
    │   ├── YouTubeLivePanel.tsx         # Real-time YouTube Data API v3 analytics card
    │   └── AnalyticsReportModal.tsx     # Executive PDF/CSV analytics report builder
    │
    └── lib/                             # Pure business logic, Firebase SDK & unit tests
        ├── firebase.ts                  # Firebase App, Auth & named Firestore DB initialization
        ├── siteContent.ts               # Default CMS payloads, URL sanitization & dynamic currency formatting
        ├── siteThemePalette.ts          # Color math, WCAG contrast ratio, presets & CSS variable propagation
        ├── studentReviews.ts            # Verified student reviews dataset, filtering, summary & windowing math
        ├── pricing.ts                   # Core checkout plan helpers & WhatsApp URL builders
        ├── currencyConverter.ts         # 4-currency conversion, installments & gateway ranking
        ├── growthLabTools.ts            # Media buyer KPI formulas (ROAS, POAS, ACoS, CPA, EPC, Max CPC)
        ├── roiSimulator.ts              # Diminishing-returns ad-spend simulation math
        ├── multiChannelAttribution.ts   # Cross-channel deduplication & 5 attribution models
        ├── scenarioComparisonPdf.ts     # Scenario comparison CSV/PDF export helpers
        ├── kpiCountUp.ts                # Scroll-triggered KPI count-up easing & stagger timing math
        ├── book3d.ts                    # 3D book rotation, drag physics, glare & gyroscope calibration
        ├── certificateGenerator.ts      # Serial hashing, QR matrix & HTML/SVG certificate templates
        ├── cohortSchedule.ts            # Countdown & MENA timezone schedule math
        ├── crmLeads.ts                  # Firestore CRM read/write helpers & CSV sanitization
        ├── marketingAffiliate.ts        # Affiliate slugify, discount validation & channel detection
        ├── mediaLibrary.ts              # Free/Paid video partitioning & Reel platform detection
        ├── graduateTestimonials.ts      # Graduate review filtering & rating breakdown
        ├── trustBadges.ts               # Regional clock & business-hours logic
        ├── themeMode.ts                 # Light/Dark mode persistence helpers
        ├── tracking.ts                  # UTM capture & analytics event dispatch
        ├── seoSchema.ts                 # Schema.org JSON-LD generator
        ├── adminAnalyticsExport.ts      # Dashboard chart PNG/SVG/CSV & report export utilities
        ├── adminAnalyticsRange.ts       # Date range slicing & delta computation
        ├── adminLoginUtils.ts           # Auth form validation & Google profile mapping
        ├── youtubeLive.ts               # YouTube duration parsing & engagement rate math
        ├── data.ts                      # Static datasets (segments, problem cards, stacking voices, media assets)
        └── appLogic.test.ts             # 50 deterministic unit tests covering all pure logic modules
```

---

## 10. Environment Variables, Scripts & Unit Tests

### Environment Variables (`.env.example`)
All secrets are server-side only (never prefixed with `VITE_`):

- `GEMINI_API_KEY` — Server-side Gemini API key (optional / runtime injected).
- `APP_URL` — Public application origin used for OAuth callbacks (`<APP_URL>/auth/callback`) and CORS origin checks.
- `YOUTUBE_API_KEY` & `YOUTUBE_CHANNEL_HANDLE` (default `@qeshawy`) — Recommended server-side credentials for live YouTube Data API v3 analytics.
- `YOUTUBE_CLIENT_ID` / `YOUTUBE_CLIENT_SECRET` — Optional YouTube OAuth 2.0 for private YouTube Studio channel access.
- `META_CLIENT_ID` / `META_CLIENT_SECRET` — Meta (Facebook/Instagram) OAuth 2.0.
- `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` — LinkedIn OAuth 2.0.
- `TIKTOK_CLIENT_ID` / `TIKTOK_CLIENT_SECRET` — TikTok OAuth 2.0.
- `SNAPCHAT_CLIENT_ID` / `SNAPCHAT_CLIENT_SECRET` — Snapchat OAuth 2.0.

### NPM Scripts

```bash
# Install dependencies
npm install

# Start full-stack Express + Vite dev server on port 3000
npm run dev

# Type-check the entire codebase (zero errors)
npm run lint

# Build production client bundle to dist/
npm run build

# Start production Express server serving dist/ and /api/*
npm run start
```

### Automated Unit Test Suite (50 Tests)

Run all 50 deterministic unit tests covering pricing, currency conversion, ROAS/ROI/attribution calculators, 3D book physics, KPI count-up animations, student reviews carousel logic, brand color contrast/CSS tokens, diploma curriculum integrity, affiliate/discount validation, certificate generation, SEO schemas, and auth validation:

```bash
npx --yes tsx --test src/lib/appLogic.test.ts
```
