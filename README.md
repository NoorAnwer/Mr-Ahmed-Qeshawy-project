# Qeshawy — مختبر النمو الحديث | Special Course Academy

**Qeshawy — Modern Growth Lab (مختبر النمو الحديث)** is a full-stack, bilingual **Arabic-first RTL (`dir="rtl"`) & English LTR (`dir="ltr"`)** educational academy, growth-marketing interactive laboratory, executive consulting portal, Student Learning Portal (`/student`), and **13-workspace No-Code CMS/CRM Admin Dashboard (`/admin`)** built for **Eng. Ahmed Omar Qeshawy (م. أحمد عمر القيشاوي)** serving learners, media buyers, and companies across **Cairo, Riyadh, Dubai, and MENA**.

The platform combines four deeply integrated experiences — the **Courses & Smart Marketer Diploma Hub (`/`)**, **Eng. Ahmed Qeshawy Executive Profile (`/about`)**, **Student Profile & Course Player (`/student`)**, and **Corbel Admin Dashboard + Full No-Code Site Studio (`/admin`)** — powered by **Firebase Authentication**, **Cloud Firestore** with hardened RBAC security rules, and an **Express.js** backend for 5-platform OAuth 2.0 social analytics, live YouTube Data API v3 telemetry, secure media uploads, and privacy-safe traffic attribution.

---

## Table of Contents

1. [Brand Identity, Bilingual System & Visual Architecture](#1-brand-identity-bilingual-system--visual-architecture)
2. [Technology Stack & Routing Architecture](#2-technology-stack--routing-architecture)
3. [Public Courses Hub (`/`) — Section-by-Section Guide](#3-public-courses-hub---section-by-section-guide)
4. [Eng. Ahmed Qeshawy Executive Profile (`/about`)](#4-eng-ahmed-qeshawy-executive-profile-about)
5. [Interactive Growth Lab Tools & Calculators](#5-interactive-growth-lab-tools--calculators)
6. [Checkout, Instant Payment Unlock & Student Learning Portal (`/student`)](#6-checkout-instant-payment-unlock--student-learning-portal-student)
7. [Admin Dashboard (`/admin`) — Complete 13-Workspace & No-Code Site Studio Guide](#7-admin-dashboard-admin--complete-13-workspace--no-code-site-studio-guide)
8. [Backend Express Server & API Reference](#8-backend-express-server--api-reference)
9. [Firebase Firestore Schema & RBAC Security Rules](#9-firebase-firestore-schema--rbac-security-rules)
10. [Complete Project Directory & File Map](#10-complete-project-directory--file-map)
11. [Environment Variables, Scripts & Automated Software Testing](#11-environment-variables-scripts--automated-software-testing)

---

## 1. Brand Identity, Bilingual System & Visual Architecture

- **Full Bilingual Arabic RTL / English LTR System (`src/context/LanguageContext.tsx` + `src/lib/i18n.ts`):**
  - Persistent live language toggle (`EN / عربي`) integrated in the responsive floating Navbar (desktop & mobile drawer), Student Profile header (`/student`), and Admin Dashboard top bar (`/admin`).
  - Persists preference in `localStorage` (`qeshawy_site_lang`), dynamically updates `<html lang="ar|en" dir="rtl|ltr">`, mirrors CSS logical spacing (`ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`), and translates navigation, Courses Hero, Live Academy Counter, Smart Marketer Diploma (10 modules / 107 lessons), Unified Course Library, QESH Methodology & Outcomes, Water-Glass Pricing copy, Dynamic FAQ, Student Portal, Lesson `CC` Captions/Transcripts, and Footer.
  - Numeric readouts, prices, currencies, formulas, KPIs, and certificate serial codes remain LTR (`dir="ltr"`, `font-variant-numeric: tabular-nums`, `.font-mono-num`).
- **Dynamic Global Typography & Copy Customizer (`src/lib/siteStudio.ts`):**
  - Managed live from **Admin Dashboard → Site Studio → Fonts & Site Copy** without editing code.
  - Supports 4 Arabic Google Fonts (**Cairo**, **Tajawal**, **IBM Plex Sans Arabic**, **Almarai**) and 4 English Google Fonts (**Plus Jakarta Sans**, **Inter**, **Space Grotesk**, **Outfit**), base font scale (`90%–115%`), heading weight (`700 / 800 / 900`), and live copy overrides for brand name, subtitle, and hero headlines/CTAs.
- **Locked Brand Wordmarks & Dynamic Palette System (`src/lib/siteThemePalette.ts`):**
  - Core **`QESHAWY`** / **`AHMED QESHAWY`** brand wordmarks lock cleanly to signature Qeshawy Cyan (`#029CE2`) across Light and Dark themes.
  - Dynamic brand palette tokens (`--accent-primary`, `--accent-secondary`, `--accent-primary-rgb`, WCAG contrast checks) propagate live to both the public site and the Admin Dashboard.
  - Light/Dark mode persists in `localStorage` (`qeshawy_site_theme`) with a zero-flash inline bootstrap script in `index.html`.
- **Liquid Glass, Ambient Shaders & Motion System (`src/index.css`, `src/components/CoursesMotionPrimitives.tsx`):**
  - **Responsive Floating Pill Navbar (`src/components/Navbar.tsx`):** Fluidly scales across mobile (`390px`), tablet (`768px`), and desktop (`1440px+`) viewports with live scroll progress indicator, bilingual toggle, and collapsible mobile menu. Keeps the Admin Dashboard link strictly on `/about` (hidden from public learners on `/`).
  - **Live WebGL2 Secondary Backdrop (`src/components/ui/AnimatedGradient.tsx`):** Smooth flowing WebGL2 wave backdrop layered beneath the post-hero sections on `/` with CSS fallback for reduced motion.
  - **Liquid Glass & Rise-Up Motion:** `.qeshawy-liquid-glass`, `.qeshawy-glass-panel`, CSS light-sweep hover animations, hover/scroll parallax cards (`CoursesHoverScrollStage`, `CoursesHoverScrollCard`), scroll rise-up reveals (`CoursesRiseUp`), and ambient pulse animations on Hero cohort & achievement badges (`.qeshawy-hero-badge-pulse`, `.qeshawy-hero-stat-pulse`) honoring `prefers-reduced-motion`.
  - **Admin Dashboard Surface:** WebGL2 **`LiquidMetal`** shader canvas (`src/components/ui/LiquidMetal.tsx`).

---

## 2. Technology Stack & Routing Architecture

| Layer | Technologies |
| --- | --- |
| **Frontend Framework** | React 19, TypeScript 5, Vite 8 |
| **Styling & Icons** | Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React |
| **Motion & WebGL Shaders** | Framer Motion (`framer-motion`), GSAP (`gsap`), `@paper-design/shaders-react`, custom WebGL2 shaders (`AnimatedGradient`, `LiquidMetal`) |
| **Charts & Document Exports** | Recharts (`recharts`), jsPDF (`jspdf`), high-res SVG/PDF certificate & PNG/SVG/CSV analytics exporters |
| **Backend Runtime** | Node.js + Express (`server.ts`), `cookie-parser`, `dotenv`, `tsx` |
| **Database & Auth** | Firebase Authentication (Google OAuth + Email/Password) & Cloud Firestore (`ai-studio-qeshawyspecialco-cda11c90-ca57-47fd-8fd4-55bc69ef9286`) |
| **Quality & Verification** | Node native test runner (`node:test` + `node:assert/strict` via `tsx --test` — **85 deterministic tests**), `tsc --noEmit`, Playwright headless Chromium E2E checks |

### SPA Routes (`src/App.tsx` + `src/lib/publicRoutes.ts`)

- **`/` (`CoursesPage.tsx`):** Main Courses & Smart Marketer Diploma Hub with editorial LeCurve-inspired layout, live catalog-synced totals, Live/Streaming Academy Counter, Flagship Diploma Showcase, 10-Module/107-Lesson Explorer, Unified Course Library, Verified Certificate Preview Modal, QESH Methodology, Interactive Growth Lab Tools, Water-Glass 3D Pricing, Real-Time Searchable FAQ, and No-Code Custom Sections.
- **`/about` (`ProfilePage.tsx`):** Eng. Ahmed Omar Qeshawy executive profile with floating Navbar (includes Admin link), intro preloader (`InkSplash`), interactive 3D playbook hero, regional live clocks, verified case studies, credentials, 2010–2026 career timeline, graduate video reviews, and No-Code Custom Sections.
- **`/student` (`StudentProfilePage.tsx`):** Dedicated Student Profile & Learning Portal with enrolled courses, progress analytics chart, custom learning-velocity target planner, graded assignments, locked/unlocked verified certificate vault, live broadcasts, recommended tracks, and **Unlocked Course Player Modal** with bilingual `CC` captions and timestamped transcript.
- **`/admin` (`CorbelAdminDashboard.tsx`):** 13-workspace Admin Dashboard & Full No-Code Site Studio with Firebase Auth RBAC and Read-Only Preview Mode.

### Global Contexts

- **`SiteContentContext` (`src/context/SiteContentContext.tsx`):** Hydrates all 9 CMS sections (`general`, `media`, `pricing`, `courses`, `videos`, `social`, `proof`, `marketing`, `diploma`) in real time from Firestore `siteSections/*`, caches safely in `localStorage` (`qeshawy_cms_cache_v1`), applies live brand palette & global typography tokens (`applySiteTypographyToDocument`), and manages Firebase Auth + Admin RBAC publishing.
- **`LanguageContext` (`src/context/LanguageContext.tsx`):** Global AR/EN language & RTL/LTR state synchronized to `<html lang dir>` and `localStorage`.

---

## 3. Public Courses Hub (`/`) — Section-by-Section Guide

1. **Editorial Courses Hero (`CoursesPage.tsx`):**
   - Live cohort announcement pill with smooth breathing pulse glow, bound dynamically to real catalog totals (`computeCatalogSummaryTotals`: active tracks, net training hours, total lessons, and applied modules).
   - Editable headline, subheadline, and CTA copy via Admin Site Studio (`content.general.copyOverrides`).
   - 4 quick value-proposition strip cards (`/01`–`/04`) jumping straight to Interactive Tools, Graded Sheets, Live Case Studies, and Verified Certificate Preview.
   - Real-time catalog summary KPI cards + staggered count-up Student Success Metric Badges (`540+ Active Learners`, `94% Completion Rate`, `+42% Avg. Salary Growth`) with smooth hover glow, scale lift, and ambient pulse animations.
2. **Live & Streaming Academy Course Counter (`CoursesLiveCounterBar.tsx` + `src/lib/liveCounter.ts`):**
   - Computes exact net hours, net minutes, lessons, modules, active live learners, enrolled count, and completed count across **All Courses** or any **single selected course** without double-counting paired tracks.
   - Controlled directly from Admin Dashboard in 4 modes:
     - **`live`:** Auto-ticks live student activity smoothly.
     - **`streaming`:** Broadcast mode featuring a pulsing rose `STREAMING` indicator, `Radio` icon, and customizable bilingual live stream headline (`streamTitleAr` / `streamTitleEn`).
     - **`paused`:** Freezes counters cleanly.
     - **`manual`:** Displays admin-defined override totals.
3. **Flagship Smart Marketer Diploma V1.0 & Interactive Curriculum Explorer (`LeCurveFlagshipAndCurriculum.tsx`, `UnifiedDiplomaChart.tsx`, `src/data/smartMarketerDiploma.ts`):**
   - Full showcase for **دبلومة المسوق الذكي (10 Modules · 107 Lessons · 15 Net Hours · 3 Live Business Cases)**.
   - Consolidated interactive bar & content-mix chart (`70% Applied Execution · 20% Strategy · 10% Case Studies & Rubric`); clicking any module bar jumps straight to that module's lessons.
   - Live curriculum search, 4-platform filter (`Meta · TikTok · Google · Snapchat`), and free Lesson 1 preview modal.
4. **Unified Course Library (`LeCurveCourseLibrary.tsx`, `src/lib/courseCatalogFilter.ts`):**
   - Merges applied programs, paid direct-checkout courses, and any new courses published via **Admin Site Studio → Add Course to (`/`)**.
   - Multi-tag intersection filtering, instant bilingual search, currency-aware pricing (`USD`, `EGP`, `SAR`, `AED`), syllabus preview, and **Interactive Verified Certificate Preview Modal (`CoursesCertificateModal.tsx`)** allowing students to personalize their Arabic/English name, city, and course track, inspect their deterministic `QSH-...` serial & QR code, and export high-resolution PDF/SVG/printable credentials (`Escape` key and close button supported).
5. **QESH Method, Interactive Growth Lab & Verified Outcomes (`LeCurveMethodLabAndOutcomes.tsx`, `CourseRoiForecastChart.tsx`, `StudentSuccessStoriesCarousel.tsx`):**
   - QESH 4-step applied methodology, interactive ROI forecast chart, embedded 5-tab Growth Lab Calculators workbench, and filterable student success stories carousel.
6. **Water-Glass 3D Pricing (`QeshawyPricing.tsx`, `PricingFaqFooter.tsx`, `src/types/pricing.ts`):**
   - Signature dark-slate contrast band with SVG water-glass refraction (`feTurbulence` + `feDisplacementMap`), 3D pointer tilt (`0°–24°`), rotating iridescent glowing rims, cursor glare, rolling odometer digits, One-Time vs. 3-Installments switcher with dynamic savings badge, and direct checkout / WhatsApp enrollment CTAs.
7. **Real-Time Searchable Dynamic FAQ (`DynamicFaqAccordion.tsx`, `src/lib/faqAccordion.ts`):**
   - Instant keyword search input across courses, certificates, payment methods, and live sessions with live `aria-live="polite"` match count pill, `<mark>` term highlighting across questions and answers, quick filter chips (`Billing`, `Curriculum`, `Certificate`), topic tabs, Expand/Collapse All toggle, `Escape`-to-clear shortcut, and XSS-safe `FAQPage` JSON-LD output.
8. **Dynamic No-Code Custom Sections (`CustomStudioSectionRenderer.tsx`):**
   - Renders visible admin-authored custom sections cleanly in Qeshawy Liquid Glass editorial style across 4 slots (`after-hero`, `after-courses`, `before-pricing`, `before-footer`) on both `/` and `/about`.
9. **Ridgeline Footer (`SiteFooter.tsx` + `RidgelineDitherFooter.tsx`):**
   - Live Cairo (EET), Riyadh (AST), and Dubai (GST) clocks strip, validated newsletter subscription, verified social channels, 3 navigation link columns, and floating WhatsApp PMO consultation trigger.

---

## 4. Eng. Ahmed Qeshawy Executive Profile (`/about`)

Implemented in `src/pages/ProfilePage.tsx`:

- **Floating Navbar with Admin Access:** Displays the Admin Dashboard trigger (`لوحة الإدارة`) alongside public navigation and bilingual switcher.
- **Intro Preloader (`InkSplash`) & Monumental Hero (`EliasHero.tsx`):** High-contrast cyan `AHMED QESHAWY` preloader (`z-[70]`, click or press any key to enter immediately), cursor-spotlight hero title, studio portrait, VSL video modal, and **Interactive 3D Playbook (`BookFullscreenModal.tsx` + `src/lib/book3d.ts`)** with drag rotation, glare, and fullscreen viewer.
- **Regional Trust & Audience Segment Router (`HeroRegionalTrustStrip.tsx`, `HeroAndKpi.tsx`):** Live regional business hours and audience-track recommendations.
- **Dedicated Verified Student Reviews Carousel (`StudentReviewsCarousel.tsx` + `src/lib/studentReviews.ts`):** Aggregate `4.9 / 5` rating, track filters, verified enrollment badges, RTL swipe support, and auto-play pause on hover/focus/reduced-motion.
- **Case Studies, Media/Reels Library & 2010–2026 Career Story (`ProofAndTimeline.tsx`, `MediaVideosReelsSection.tsx`, `FullScreenScrollFX.tsx`, `AhmedBiographyTimeline.tsx`):** Verified business outcomes (`-35% CAC`, `30%` cost savings), PMI & academic credentials, TEDx highlights, free/paid training videos & short-form Reels, and interactive narrative timeline.
- **Custom Studio Sections Support:** Supports all 4 dynamic placement slots targeting `'about'`.

---

## 5. Interactive Growth Lab Tools & Calculators

Mounted inside `src/components/InteractiveToolsWorkbench.tsx` (`#tools-lab`):

1. **Media Buyer ROAS, CAC & Break-Even Calculator (`src/lib/growthLabTools.ts`):** Calculates Break-Even ROAS, POAS, ACoS, CPA headroom, Target Cost Cap, EPC, Max CPC, net profit per order, and automated scale/fix verdicts.
2. **Dynamic ROI & Ad-Spend Simulator (`RoiSimulationPanel.tsx` + `src/lib/roiSimulator.ts`):** Models diminishing returns, creative refresh lift, marginal ROAS sweet spot, and one-click WhatsApp summary sharing.
3. **Multi-Channel Meta & TikTok Attribution Simulator (`MultiChannelAttributionPanel.tsx` + `src/lib/multiChannelAttribution.ts`):** Models cross-channel overlap deduplication across 5 attribution models (Last-Click, First-Click, Linear, Time-Decay, Data-Driven) and recommends optimal budget splits.
4. **Budget Scenario Comparison & Export (`ScenarioComparisonPanel.tsx` + `src/lib/scenarioComparisonPdf.ts`):** Side-by-side comparison of ad-spend scenarios with formula-safe CSV export and branded PDF report generation.
5. **Regional Currency Converter (`RegionalCurrencyBar.tsx` + `src/lib/currencyConverter.ts`):** Real-time switching across `USD`, `EGP`, `SAR`, and `AED` with installment math and region-ranked payment gateways (Visa/Mastercard, Apple Pay, Mada, Tabby, InstaPay, Vodafone Cash, Fawry).

---

## 6. Checkout, Instant Payment Unlock & Student Learning Portal (`/student`)

- **Checkout Modal & Instant Course Unlock (`Modals.tsx` + `src/lib/studentPortal.ts`):**
  - Captures learner info, currency, payment method, live **Discount Code validation & Affiliate attribution** (`src/lib/marketingAffiliate.ts`), and automatic UTM/traffic channel attribution (`src/lib/tracking.ts`).
  - Submits write-only orders (`QSH-...`) directly to Firestore `/orders/{orderId}` and executes `unlockCourseAfterPayment` so the purchased course unlocks immediately inside `/student` with existing progress and certificates preserved.
- **Student Profile & Dashboard (`src/pages/StudentProfilePage.tsx`):**
  - Bilingual AR/EN switcher, Light/Dark theme switch, responsive header, and 6 workspace tabs (`Overview`, `My Enrolled Courses`, `Assignments & Rubric`, `Verified Certificates Vault`, `Live Broadcasts`, `Recommended Tracks`).
  - **Real-Time Progress Analytics (`StudentProgressAnalyticsChart.tsx` + `src/lib/studentAnalytics.ts`):** Tracks completed modules, assignment scores, learning velocity, and a customizable weekly pace target setter with projected graduation dates.
  - **Unlocked Course Player Modal (`UnlockedCoursePlayerModal.tsx`):** Interactive lesson playlist, completion tracking, attached execution tools, **live bilingual `CC` captions toggle (AR/EN)**, collapsible clickable timestamped transcript (`buildLessonCaptions` in `src/lib/i18n.ts`), and `Escape` key dismissal.
  - **Verified Certificates Vault (`CertificatePreviewModal.tsx` + `src/lib/certificatePdfExporter.ts`):** Auto-unlocks when lessons & assignments reach 100%, renders deterministic `QSH-...` serials & QR verification matrices, supports 3 visual themes, and exports high-resolution PDF/SVG/printable credentials.
- **Consulting & Auth Modals (`Modals.tsx`, `StudentDashboardModal.tsx`, `AuthSplitCard.tsx`):** Corporate PMO & 1:1 advisory intake saved to Firestore `/consultLeads/{refId}`, VSL preview modal, and split-screen Firebase Google + Email/Password auth UI.

---

## 7. Admin Dashboard (`/admin`) — Complete 13-Workspace & No-Code Site Studio Guide

Implemented in `src/components/CorbelAdminDashboard.tsx` with modular workspace panels and **Firebase Auth RBAC + Read-Only Preview Mode** (`AdminSmokeyLogin.tsx`).

### All 13 Admin Workspaces

| # | View ID | Panel / Module | Capabilities |
| --- | --- | --- | --- |
| 1 | `dashboard` | Executive Analytics (`CorbelAdminDashboard.tsx`, `YouTubeLivePanel.tsx`, `AnalyticsReportModal.tsx`, `CertificateGeneratorWidget.tsx`) | Multi-metric KPI cards, interactive Recharts time-series & channel charts, date-range slicing (`7d`/`30d`/`90d`), PNG/SVG/CSV chart exports, Executive PDF Analytics Report builder, live YouTube Data API v3 stats, and Certificate Generator studio. |
| 2 | `studio` | **Full No-Code Site Studio (`AdminSiteStudioPanel.tsx`, `AdminLiveCounterPanel.tsx`, `src/lib/siteStudio.ts`)** | **4 integrated no-code tabs:** **(1) Add New Course to (`/`)** — publishes a paired `ProgramItem` + `PaidCourseItem` directly to the public Courses Library & Live Counter without double-counting; **(2) Custom Sections Builder** — creates, edits, reorders, hides/shows, and deletes custom Liquid Glass sections targeting `/` or `/about` across 4 slots with bilingual copy, highlights, metrics, images, and safe CTAs; **(3) Global Fonts & Site Copy** — selects AR/EN Google Fonts, base font scale (`90%–115%`), heading weight, and brand/hero copy overrides; **(4) Live & Streaming Counter Control** — toggles `live`, `streaming` (with custom AR/EN broadcast banner), `paused`, and `manual` modes. |
| 3 | `diploma` | Smart Marketer Diploma CMS (`AdminDiplomaPanel.tsx`) | Full CRUD over all 10 modules and 107 lessons, QESH/rubric/case metadata editing, reordering, URL sanitization, formula-safe CSV export, and Firestore publishing (`siteSections/diploma`). |
| 4 | `marketing` | Affiliates, Discounts & Traffic (`AdminMarketingPanel.tsx`) | Manage affiliate marketers & referral links, create/toggle discount codes (percentage, expiry, scope, max uses, price floor), and inspect real-time visitor attribution from `/api/marketing/traffic`. |
| 5 | `crm` | Orders & Consulting Leads CRM (`AdminCrmPanel.tsx`) | Real-time Firestore tables for `/orders` and `/consultLeads`, status triage, private admin notes, pre-filled WhatsApp follow-ups, filtering, and CSV export. |
| 6 | `courses` | Courses & Playbooks CMS (`AdminPaidCoursesPanel.tsx`) | Manage paid courses, USD/regional pricing, payment gateway links, syllabus highlights, badges, and 3D Hero Playbooks (`siteSections/courses`). |
| 7 | `pricing` | Pricing & Plans (`AdminPricingPanel.tsx`) | Visual CMS for `QeshawyPricing.tsx`: eyebrow/title/copy, currency, default billing mode, water-glass refraction toggle, 3D tilt angle (`0°–24°`), WhatsApp/enterprise CTA, plan CRUD, Popular highlight, live savings preview, and feature bullets (`siteSections/pricing`). |
| 8 | `media` | Media & Upload Studio (`CorbelAdminDashboard.tsx`) | Binary uploads (`POST /api/media/upload`) for studio videos (MP4/WebM/MOV ≤ 25MB) and images (PNG/JPG/WebP ≤ 6MB), hero media URLs, and alt text (`siteSections/media`). |
| 9 | `videos` | Videos & Reels Library (`AdminMediaVideosPanel.tsx`) | Manage Free/Paid training videos, YouTube channel URL, and short-form Reels (TikTok/Instagram/YouTube Shorts) with automatic platform detection (`siteSections/videos`). |
| 10 | `social` | Social OAuth & Live Analytics (`CorbelAdminDashboard.tsx`, `YouTubeLivePanel.tsx`) | Connect/disconnect 5 platforms (**YouTube**, **Meta**, **LinkedIn**, **TikTok**, **Snapchat**) via OAuth 2.0, view live followers/views/engagement, and archive snapshots to Firestore `/socialSnapshots/{platformId}`. |
| 11 | `site` | Site Info, Live Counter & Editorial CMS (`CorbelAdminDashboard.tsx`) | 5 structured sub-tabs (`general`, `about`, `cases`, `testimonials`, `faqs`) editing contact details, Live Counter controls, credentials, timeline, case studies, testimonials, and FAQs. |
| 12 | `colors` | Brand Color Scheme Customizer (`AdminColorSchemeCustomizer.tsx`) | Primary & Secondary color pickers, HEX inputs, 6 one-click presets, WCAG contrast ratio badges (Light & Dark), swap/reset tools, live preview card, and Firestore publishing (`siteSections/general`). |
| 13 | `settings` | System Settings & Security (`CorbelAdminDashboard.tsx`) | Embedded Brand Color Scheme Customizer, per-section reset tools, Firestore RBAC diagnostics, bilingual switch, and Admin session controls. |

---

## 8. Backend Express Server & API Reference

Entry point: `server.ts` (runs on port `3000`; mounts Vite middlewares in development and serves `dist/` SPA in production).

| Method & Route | Purpose & Security Controls |
| --- | --- |
| `GET /api/social/status` | Returns OAuth configuration status, missing environment variables, connection state, and redirect URI for all 5 social platforms + `YOUTUBE_API_KEY` status. |
| `GET /api/youtube/live` | Fetches live YouTube Data API v3 channel stats and recent videos (`?handle=@qeshawy&maxVideos=8&days=30`) via OAuth token or server-side `YOUTUBE_API_KEY`. Strict handle/ID validation. |
| `GET /api/social/auth-url` | Mints a provider OAuth 2.0 authorize URL (`youtube`, `meta`, `linkedin`, `tiktok`, `snapchat`) with a browser-bound `HttpOnly`, `Secure`, `SameSite=None` CSRF state cookie (`10m` TTL). |
| `GET /auth/callback` | Unified OAuth callback validating CSRF state nonce, exchanging code server-side, setting a `7d` session cookie, and closing the popup via safe `postMessage`. |
| `GET /api/social/analytics` | Aggregates live analytics across connected OAuth social accounts and API-key YouTube fallback. |
| `POST /api/social/disconnect` | Revokes/clears a single provider token from the server session store. Origin-validated. |
| `POST /api/media/upload` | Raw binary upload (`video/mp4`, `video/webm`, `video/quicktime` ≤ 25MB; `image/png`, `image/jpeg`, `image/webp` ≤ 6MB) with Origin checks, MIME allowlist, crypto-random filenames, path-traversal guards, and `X-Content-Type-Options: nosniff`. |
| `POST /api/marketing/track-visit` | Privacy-safe visit & affiliate click counter (`google_ads`, `seo`, `affiliate`, `social`, `direct`) persisted via `server/marketingTraffic.ts`. Origin-validated. |
| `GET /api/marketing/traffic` | Returns aggregated channel totals, daily time-series (`?days=7..90`), and per-affiliate click metrics. |

---

## 9. Firebase Firestore Schema & RBAC Security Rules

Defined in `firebase-blueprint.json` and enforced by `firestore.rules` (default-deny `match /{document=**} { allow read, write: if false; }`):

| Collection | Access Policy | Purpose |
| --- | --- | --- |
| `/siteSections/{sectionId}` | **Public Read** (allowed section IDs only); **Verified Admin Write** | Stores the 9 live CMS documents: `general` (including `sitePalette`, `liveCounterConfig`, `typography`, `customSections`, `copyOverrides`), `media`, `pricing`, `courses`, `videos`, `social`, `proof`, `marketing`, `diploma`. |
| `/admins/{uid}` | **Self or Verified Admin Read**; **Verified Admin Write** | Authorized administrator UIDs (`role == 'admin'`) paired with the bootstrapped admin email (`nooranwer212@gmail.com`). |
| `/socialSnapshots/{platformId}` | **Verified Admin Only** (Read & Write) | Archived live social analytics snapshots (`youtube`, `meta`, `linkedin`, `tiktok`, `snapchat`) with numeric bounds validation. |
| `/orders/{orderId}` | **Public Write-Only Create** (`status == 'new'`, `adminNotes == ''`, `updatedBy == ''`); **Verified Admin Read/Update/Delete** | Checkout orders (`QSH-...`), currency totals, payment method, UTM tags, discount codes, and affiliate attribution. |
| `/consultLeads/{refId}` | **Public Write-Only Create** (`status == 'new'`, `adminNotes == ''`, `updatedBy == ''`); **Verified Admin Read/Update/Delete** | Corporate PMO & 1:1 consulting inquiries (`QSH-CNS-...`) with triage status and private admin notes. |

---

## 10. Complete Project Directory & File Map

```text
.
├── index.html                           # RTL/LTR HTML entry, Google Fonts, static Schema.org JSON-LD, zero-flash theme script
├── metadata.json                        # App metadata & capabilities
├── package.json                         # Dependencies & npm scripts
├── server.ts                            # Express full-stack server (OAuth, YouTube live, uploads, traffic, Vite/SPA)
├── vite.config.ts                       # Vite + React + Tailwind v4 configuration
├── firestore.rules                      # Hardened Firestore RBAC & schema validation rules
├── firebase-blueprint.json              # Canonical Firestore entity & collection blueprints
├── firebase-applet-config.json          # Provisioned Firebase client configuration
├── .env.example                         # Server-side environment variable template
│
├── server/                              # Express backend services
│   ├── socialOAuth.ts                   # 5-platform OAuth 2.0 CSRF/token exchange & live analytics fetchers
│   ├── youtubeApi.ts                    # YouTube Data API v3 channel & video statistics client
│   └── marketingTraffic.ts              # Privacy-safe visitor & affiliate click persistence
│
└── src/
    ├── main.tsx                         # React root mount
    ├── App.tsx                          # Multi-route SPA shell (/, /about, /student, /admin) & global modals
    ├── index.css                        # Tailwind v4 entry, dynamic typography vars, dark mode, liquid glass & hero pulse CSS
    │
    ├── context/
    │   ├── SiteContentContext.tsx       # Firestore CMS hydration, Firebase Auth/RBAC, palette & typography sync
    │   └── LanguageContext.tsx          # Bilingual AR (RTL) / EN (LTR) state & <html lang dir> sync
    │
    ├── pages/
    │   ├── CoursesPage.tsx              # / — Courses Hub, Hero pulse badges, Live Counter, Diploma, Library, Pricing & FAQ
    │   ├── ProfilePage.tsx              # /about — Eng. Ahmed Qeshawy profile, 3D playbook, timeline & reviews
    │   └── StudentProfilePage.tsx       # /student — Student dashboard, progress analytics, assignments, certs & course player
    │
    ├── data/
    │   └── smartMarketerDiploma.ts      # Seeded Smart Marketer Diploma V1.0 (10 modules, 107 lessons, QESH, rubric)
    │
    ├── hooks/
    │   └── useSynchronizedScrollProgress.ts # Synchronized scroll progress tracking hook
    │
    ├── types/
    │   └── pricing.ts                   # QeshawyPricing schema, plans, installment savings math & checkout routing
    │
    ├── components/
    │   ├── ui/
    │   │   ├── AnimatedGradient.tsx     # WebGL2 live wave background for public secondary sections
    │   │   └── LiquidMetal.tsx          # WebGL2 liquid metal background for Admin Dashboard
    │   │
    │   ├── Navbar.tsx                   # Responsive floating pill Navbar with live brand overrides & language toggle
    │   ├── CoursesLiveCounterBar.tsx    # Live / Streaming / Paused / Manual academy & per-course counter bar
    │   ├── CoursesMotionPrimitives.tsx  # Rise-up, hover-glow & scroll-parallax motion primitives
    │   ├── CustomStudioSectionRenderer.tsx # Renderer for Admin Site Studio custom no-code sections (/ & /about)
    │   ├── LeCurveFlagshipAndCurriculum.tsx # Flagship Diploma dark showcase & 10-module / 107-lesson explorer
    │   ├── UnifiedDiplomaChart.tsx      # Interactive 10-module hours & 70/20/10 content mix bar chart
    │   ├── LeCurveCourseLibrary.tsx     # Unified filterable course & paid program library
    │   ├── LeCurveMethodLabAndOutcomes.tsx # QESH methodology, ROI forecast, Growth Lab & outcomes showcase
    │   ├── CourseRoiForecastChart.tsx   # Interactive course ROI forecast chart
    │   ├── CoursesCertificateModal.tsx  # Personalized verified certificate preview modal for /
    │   ├── CertificatePreviewModal.tsx  # Shared verified certificate viewer with QR, styles, Escape close & PDF export
    │   ├── CertificateVerificationModal.tsx # Credential serial verification modal
    │   ├── CertificateGeneratorWidget.tsx # Admin & diploma certificate generator studio
    │   ├── DynamicFaqAccordion.tsx      # Real-time searchable FAQ with match highlighting, pills & JSON-LD
    │   ├── QeshawyPricing.tsx           # Water-glass refraction & 3D-tilt pricing cards with odometer prices
    │   ├── PricingFaqFooter.tsx         # Pricing, FAQ & pre-footer CTA composition
    │   ├── SiteFooter.tsx               # Public footer host with Cairo/Riyadh/Dubai clocks & newsletter
    │   ├── RidgelineDitherFooter.tsx    # Interactive dithered footer canvas
    │   ├── ScrollToTopButton.tsx        # Floating scroll-to-top utility button
    │   ├── ThemeSwitchButton.tsx        # Nav & floating Light/Dark theme switch
    │   ├── MotionPrimitives.tsx         # BlurFadeIn, CountUpKPI & SafeImage primitives
    │   ├── SeoStructuredData.tsx        # Runtime Schema.org JSON-LD graph injector
    │   │
    │   ├── QeshawyScrollHero.tsx        # Scroll-scrubbed motion hero showcase
    │   ├── EliasHero.tsx                # /about InkSplash preloader, cyan display hero & 3D book
    │   ├── HeroAndKpi.tsx               # /about hero wrapper, KPI counters & segment router
    │   ├── HeroRegionalTrustStrip.tsx   # Cairo/Riyadh/Dubai live clocks & regional trust strip
    │   ├── RegionalTrustBadges.tsx      # Regional presence indicators
    │   ├── BookFullscreenModal.tsx      # Fullscreen interactive 3D playbook inspector
    │   ├── AhmedBiographyTimeline.tsx   # Executive biography milestones timeline
    │   ├── JourneyPathSection.tsx       # Learning & career progression journey path
    │   ├── StudentReviewsCarousel.tsx   # Verified student reviews carousel with track filters & swipe
    │   ├── StudentSuccessStoriesCarousel.tsx # Track-filterable student success stories carousel
    │   ├── GraduateTestimonialsSection.tsx # Filterable graduate testimonials grid
    │   ├── GraduateVideoReviewModal.tsx # Embedded graduate video testimonial player
    │   ├── ProofAndTimeline.tsx         # Case studies, executive voices, credentials & story
    │   ├── MediaVideosReelsSection.tsx  # Free/Paid training lectures & Reels gallery
    │   ├── FullScreenScrollFX.tsx       # Full-screen narrative scroll timeline (2010–2026)
    │   ├── SmartMarketerDiplomaSection.tsx # Detailed diploma syllabus & roadmap section
    │   ├── CohortScheduleWidget.tsx     # Live cohort countdown & MENA timezone schedule
    │   ├── AnalyticsAndProcess.tsx      # Applied learning process & measurement framework
    │   ├── UspAndPrograms.tsx           # Programs & USP cards
    │   ├── PaidCoursesSection.tsx       # Paid direct-checkout course cards
    │   │
    │   ├── InteractiveToolsWorkbench.tsx # 5-tab Growth Lab workbench & ROAS/CAC calculator
    │   ├── RoiSimulationPanel.tsx       # Diminishing-returns ad-spend ROI simulator
    │   ├── MultiChannelAttributionPanel.tsx # Meta & TikTok 5-model attribution simulator
    │   ├── ScenarioComparisonPanel.tsx  # Scenario comparison with CSV & PDF export
    │   ├── RegionalCurrencyBar.tsx      # Multi-currency switcher (USD/EGP/SAR/AED)
    │   │
    │   ├── UnlockedCoursePlayerModal.tsx # Student unlocked course player with bilingual CC captions & transcript
    │   ├── StudentProgressAnalyticsChart.tsx # Live student velocity, completion & target date analytics
    │   ├── StudentDashboardModal.tsx    # Trainee login & quick portal modal
    │   ├── AuthSplitCard.tsx            # Split-screen glassmorphic auth UI with GrainGradient shader
    │   ├── Modals.tsx                   # CheckoutModal, ConsultModal & VslModal
    │   │
    │   ├── CorbelAdminDashboard.tsx     # Main 13-workspace Admin Dashboard shell
    │   ├── AdminSmokeyLogin.tsx         # Admin Gmail/Email login & Read-Only Preview gate
    │   ├── AdminSiteStudioPanel.tsx     # 4-tab No-Code Site Studio (Add Course, Sections, Fonts/Copy, Counter)
    │   ├── AdminLiveCounterPanel.tsx    # Live / Streaming / Paused / Manual counter control panel
    │   ├── AdminColorSchemeCustomizer.tsx # Dynamic brand color customizer with WCAG checks & preview
    │   ├── AdminPricingPanel.tsx        # Water-Glass Pricing CMS editor
    │   ├── AdminDiplomaPanel.tsx        # 10-module / 107-lesson Smart Marketer Diploma CMS editor
    │   ├── AdminPaidCoursesPanel.tsx    # Paid courses & gateways CMS editor
    │   ├── AdminMarketingPanel.tsx      # Affiliates, discount codes & visitor traffic panel
    │   ├── AdminCrmPanel.tsx            # Orders & consulting leads CRM triage panel
    │   ├── AdminMediaVideosPanel.tsx    # Videos & Reels library CMS editor
    │   ├── YouTubeLivePanel.tsx         # Live YouTube Data API v3 analytics card
    │   └── AnalyticsReportModal.tsx     # Executive PDF/CSV analytics report builder
    │
    └── lib/                             # Pure domain logic, Firebase SDK & automated unit tests
        ├── firebase.ts                  # Firebase App, Auth & named Firestore DB bootstrap
        ├── siteContent.ts               # Default 9-section CMS payloads, URL sanitization & merge helpers
        ├── siteStudio.ts                # No-Code Site Studio typography, copy overrides, custom sections & course factory
        ├── liveCounter.ts               # Live/Streaming/Paused/Manual course & student counter calculations
        ├── i18n.ts                      # Full AR/EN translation dictionaries & timestamped lesson CC caption generator
        ├── studentPortal.ts             # Student portal state, payment-to-course unlock, assignments & certificates
        ├── studentAnalytics.ts          # Student velocity, module progress & projected graduation math
        ├── siteThemePalette.ts          # Brand color math, WCAG contrast ratio, presets & CSS variable injection
        ├── pricing.ts                   # Checkout plan definitions & WhatsApp URL builders
        ├── currencyConverter.ts         # 4-currency conversion, installment math & regional payment gateways
        ├── growthLabTools.ts            # ROAS, POAS, ACoS, CPA, EPC & Max CPC calculator formulas
        ├── roiSimulator.ts              # Ad-spend scaling & diminishing-returns math
        ├── multiChannelAttribution.ts   # Cross-channel deduplication & 5 attribution models
        ├── roiForecast.ts               # Course ROI projection curves
        ├── scenarioComparisonPdf.ts     # Scenario comparison formula-safe CSV & PDF export helpers
        ├── courseCatalogFilter.ts       # Multi-tag & bilingual search course catalog engine
        ├── faqAccordion.ts              # FAQ merging, bilingual search, quick keywords & XSS-safe JSON-LD
        ├── lecurveCoursesLayout.ts      # Unified diploma chart & course library data builders
        ├── kpiCountUp.ts                # Staggered count-up easing & Courses hero metric specs
        ├── book3d.ts                    # 3D book drag physics, glare & gyroscope math
        ├── certificateGenerator.ts      # Deterministic QSH serials, QR matrix & printable HTML templates
        ├── certificatePdfExporter.ts    # High-res PDF & XML-valid SVG certificate exporter
        ├── certificateVerification.ts   # Credential serial validation helpers
        ├── cohortSchedule.ts            # Live cohort countdown & Cairo/Riyadh/Dubai timezone schedules
        ├── crmLeads.ts                  # Firestore orders/consult leads helpers & CSV export
        ├── marketingAffiliate.ts        # Affiliate slugify, discount validation & channel attribution
        ├── mediaLibrary.ts              # Free/Paid video partitioning & Reel platform detection
        ├── studentReviews.ts            # Verified student reviews filtering, aggregation & carousel math
        ├── studentSuccessStories.ts     # Track-filterable success stories carousel helpers
        ├── graduateTestimonials.ts      # Graduate review filtering & rating breakdown
        ├── trustBadges.ts               # Regional clocks & business-hours logic
        ├── publicRoutes.ts              # SPA pathname normalization & public navigation definitions
        ├── scrollProgress.ts            # Synchronized scroll progress math
        ├── retroDotMatrix.ts            # Dot-matrix visual helper
        ├── themeMode.ts                 # Light/Dark mode persistence
        ├── tracking.ts                  # UTM parameter capture & analytics tracking
        ├── seoSchema.ts                 # Schema.org JSON-LD graph generator
        ├── adminAnalyticsExport.ts      # Dashboard PNG/SVG/CSV & PDF report export helpers
        ├── adminAnalyticsRange.ts       # Date-range slicing & delta math
        ├── adminLoginUtils.ts           # Auth form validation & Google profile mapping
        ├── youtubeLive.ts               # ISO duration parsing & YouTube engagement math
        ├── data.ts                      # Core datasets (programs, segments, case studies, credentials)
        ├── appLogic.test.ts             # 70 core business-logic unit tests
        ├── i18n.test.ts                 # 8 bilingual i18n & lesson CC caption unit tests
        └── siteStudio.test.ts           # 7 Site Studio & Streaming Live Counter unit tests
```

---

## 11. Environment Variables, Scripts & Automated Software Testing

### Environment Variables (`.env.example`)

All secrets are strictly server-side (never prefixed with `VITE_`):

- `GEMINI_API_KEY` — Optional server-side Gemini API key.
- `APP_URL` — Public application origin for OAuth callbacks (`<APP_URL>/auth/callback`) and Origin validation.
- `YOUTUBE_API_KEY` & `YOUTUBE_CHANNEL_HANDLE` (default `@qeshawy`) — Server-side credentials for live YouTube Data API v3 channel analytics.
- `YOUTUBE_CLIENT_ID` / `YOUTUBE_CLIENT_SECRET` — Optional YouTube OAuth 2.0 for private YouTube Studio stats.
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

# Run strict TypeScript check (zero errors)
npm run lint

# Build production client bundle to dist/
npm run build

# Start production Express server serving dist/ and /api/*
npm run start
```

### Automated Unit Test Suite (85 Passing Tests)

Run all three test suites covering core calculators, pricing & currency math, diploma integrity, live & streaming academy counter, verified certificates & high-res PDF export, bilingual AR/EN translations & `CC` lesson captions, payment-to-course unlock flows, dynamic FAQ search, and the No-Code Site Studio (typography, custom sections, quick course publisher):

```bash
npx --yes tsx --test src/lib/appLogic.test.ts src/lib/i18n.test.ts src/lib/siteStudio.test.ts
```
