import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Copy,
  CreditCard,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  Info,
  LayoutDashboard,
  Link2,
  LogIn,
  LogOut,
  Megaphone,
  Moon,
  MoreHorizontal,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sun,
  Trash2,
  Unlink,
  UploadCloud,
  Video,
  Wand2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import { db, auth } from '../lib/firebase';
import { AdminSmokeyLogin } from './AdminSmokeyLogin';
import { AdminCrmPanel } from './AdminCrmPanel';
import { AdminMarketingPanel } from './AdminMarketingPanel';
import { AdminDiplomaPanel } from './AdminDiplomaPanel';
import { AdminPricingPanel } from './AdminPricingPanel';
import { AdminColorSchemeCustomizer } from './AdminColorSchemeCustomizer';
import { AdminPaidCoursesPanel } from './AdminPaidCoursesPanel';
import { AdminMediaVideosPanel } from './AdminMediaVideosPanel';
import { AnalyticsReportModal } from './AnalyticsReportModal';
import { YouTubeLivePanel } from './YouTubeLivePanel';
import { AdminLiveCounterPanel } from './AdminLiveCounterPanel';
import { AdminSiteStudioPanel } from './AdminSiteStudioPanel';
import { AdminOnboardingTour } from './AdminOnboardingTour';
import LiquidMetal from './ui/LiquidMetal';
import {
  markAdminTourCompleted,
  shouldAutoStartAdminTour,
} from '../lib/adminTour';
import { downloadEnrollmentStatsCsv } from '../lib/studentEnrollmentCsv';
import { loadStudentPortalState } from '../lib/studentPortal';
import {
  uploadImageAssetFile,
  type VideoThumbnailMode,
  type VideoThumbnailPosition,
} from '../lib/videoThumbnail';
import {
  DEFAULT_LIVE_COUNTER_CONFIG,
  sanitizeLiveCounterConfig,
  stepLiveStudentTick,
  type LiveCounterConfig,
} from '../lib/liveCounter';
import {
  DEFAULT_WEBSITE_PALETTE,
  WEBSITE_PALETTE_PRESETS,
  applyWebsitePaletteToDocument,
  buildAdminDashboardCssVars,
  getWebsitePalettePreset,
  normalizeWebsitePalette,
  type WebsitePaletteConfig,
} from '../lib/siteThemePalette';
import type { PaidCourseItem, VideoAccessTier } from '../lib/mediaLibrary';
import {
  computeYouTubeSnapshotDeltas,
  fetchYouTubeLiveStats,
  readYouTubeSnapshotFromFirestore,
  saveYouTubeSnapshotToFirestore,
  type YouTubeLivePayload,
  type YouTubeSnapshotRecord,
} from '../lib/youtubeLive';
import {
  FIRESTORE_CRM_DATABASE_ID,
  fetchCrmSnapshotFromFirestore,
  subscribeConsultLeads,
  subscribeOrderLeads,
  type ConsultLeadRecord,
  type OrderLeadRecord,
} from '../lib/crmLeads';
import {
  exportDashboardChart,
  type AnalyticsChartId,
  type AnalyticsExportFormat,
  type AnalyticsReportSnapshot,
} from '../lib/adminAnalyticsExport';
import {
  DATE_RANGE_OPTIONS,
  computeFilteredAnalytics,
  type AnalyticsDateRange,
  type FilteredAnalyticsResult,
} from '../lib/adminAnalyticsRange';
import {
  DEFAULT_SITE_CONTENT,
  type CaseStudyItem,
  type GeneralSectionData,
  type HeroPlaybookCard,
  type MediaSectionData,
  type SiteSectionId,
  type SocialLinkItem,
  type TestimonialItem,
  type VideoLessonItem,
  isSafeUrl,
  sanitizeUrl,
} from '../lib/siteContent';
import {
  MEDIA_ASSETS,
  type FaqItem,
  type ProgramCategory,
  type ProgramItem,
} from '../lib/data';
import { CertificateGeneratorWidget } from './CertificateGeneratorWidget';

export type CorbelPalette = 'qeshawy' | 'mono' | 'ocean' | 'sage';
export type CorbelTheme = 'light' | 'dark';

type ViewId =
  | 'dashboard'
  | 'studio'
  | 'diploma'
  | 'marketing'
  | 'crm'
  | 'courses'
  | 'pricing'
  | 'media'
  | 'videos'
  | 'social'
  | 'site'
  | 'colors'
  | 'settings';

type SiteSubTab = 'general' | 'about' | 'cases' | 'testimonials' | 'faqs';
type Scope = 'all' | 'video' | 'social';

interface LiveSocialPlatform {
  platformId: 'youtube' | 'meta' | 'linkedin' | 'tiktok' | 'snapchat';
  displayName: string;
  arabicLabel: string;
  connected: boolean;
  configured: boolean;
  missingVars: string[];
  developerPortalUrl: string;
  accountName?: string;
  handle?: string;
  avatarUrl?: string;
  followers: number;
  views: number;
  postsCount: number;
  engagementRate: number;
  syncedAt?: string;
  recentPosts?: Array<{
    title: string;
    views: number;
    likes: number;
    publishedAt?: string;
  }>;
  error?: string;
}

export interface CorbelAdminDashboardProps {
  onBackToSite: () => void;
  palette?: CorbelPalette;
  theme?: CorbelTheme;
  onThemeChange?: (next: CorbelTheme) => void;
}

/* ── motion vocabulary (Corbel) ─────────────────────────────────────────── */
const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
const BACK: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* ── formatters ─────────────────────────────────────────────────────────── */
const num = (n: number) => Math.round(n).toLocaleString('en-US');
const compactNum = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return Math.round(n).toLocaleString('en-US');
};
const pct = (n: number, d = 1) => `${(n * 100).toFixed(d)}%`;
const initialsOf = (name: string) =>
  name
    .replace(/&/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('') || 'AQ';

const fillY = (v: number, max: number) =>
  (1 - Math.min(1, v / Math.max(1, max))) * 100;

/* ── baseline analytics series (blended with live OAuth when connected) ── */
const YEAR = 2026;
const MONTH = 9;
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const SCOPES: { id: Scope; label: string }[] = [
  { id: 'all', label: 'All Channels' },
  { id: 'video', label: 'YouTube & Video' },
  { id: 'social', label: 'Social & Web' },
];
const BASE_SERIES: Record<'video' | 'social', Record<'cur' | 'prev', number[]>> = {
  video: {
    cur: [18.4, 21.2, 24.8, 22.9, 28.5, 34.2, 31.6, 35.8, 39.4, 44.2, 48.0, 52.5],
    prev: [12.1, 14.0, 16.5, 15.8, 19.2, 23.4, 21.9, 24.1, 26.8, 29.4, 32.0, 36.2],
  },
  social: {
    cur: [14.2, 16.5, 19.1, 18.4, 22.7, 26.9, 25.4, 28.2, 31.5, 36.8, 39.6, 43.2],
    prev: [10.4, 11.8, 13.9, 13.1, 15.7, 18.6, 17.5, 19.8, 22.1, 24.5, 27.1, 30.8],
  },
};
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAYPARTS = ['12 AM – 8 AM', '8 AM – 12 PM', '12 PM – 4 PM', '4 PM – 12 AM'];
const DAYPART_SHORT = ['12–8a', '8a–12p', '12–4p', '4p–12a'];
const HEAT: Record<'video' | 'social', number[][]> = {
  video: [
    [920, 840, 890, 1020, 1180, 1420, 1340],
    [3200, 2950, 3480, 3120, 2890, 4100, 4450],
    [4100, 3950, 4420, 4850, 4620, 5900, 6200],
    [6400, 5900, 6950, 6720, 5800, 5100, 6350],
  ],
  social: [
    [640, 590, 620, 710, 820, 1100, 980],
    [2450, 2280, 2650, 2490, 2310, 3300, 3580],
    [3120, 2980, 3390, 3680, 3540, 4520, 4810],
    [4820, 4490, 5180, 4920, 4380, 3950, 4720],
  ],
};
const EQ: Record<Scope, number[]> = {
  all: [0.44, 0.58, 0.52, 0.72, 0.65, 0.78, 0.62, 0.86, 0.74, 0.92],
  video: [0.48, 0.62, 0.56, 0.74, 0.68, 0.82, 0.7, 0.88, 0.8, 0.95],
  social: [0.38, 0.5, 0.46, 0.64, 0.58, 0.7, 0.54, 0.76, 0.66, 0.84],
};

/* ── navigation metadata ────────────────────────────────────────────────── */
const TABS: ViewId[] = [
  'dashboard',
  'studio',
  'diploma',
  'marketing',
  'crm',
  'courses',
  'pricing',
  'media',
  'videos',
  'social',
  'site',
];
const TABS_NARROW = 5;

const PAGES: Record<
  ViewId,
  { label: string; title: string; icon: LucideIcon }
> = {
  dashboard: {
    label: 'Analytics',
    title: 'Growth & Social Analytics',
    icon: LayoutDashboard,
  },
  studio: {
    label: 'Site Studio',
    title: 'Full Site Studio · استوديو التحكم الكامل',
    icon: Wand2,
  },
  diploma: {
    label: 'Smart Marketer',
    title: 'دبلومة المسوق الذكي — Smart Marketer Diploma',
    icon: GraduationCap,
  },
  marketing: {
    label: 'Marketing',
    title: 'Marketing, Affiliates & Traffic',
    icon: Megaphone,
  },
  crm: {
    label: 'CRM',
    title: 'Leads & Orders CRM',
    icon: Inbox,
  },
  courses: {
    label: 'Courses',
    title: 'Courses & Hero Playbooks',
    icon: BookOpen,
  },
  pricing: {
    label: 'الأسعار',
    title: 'الأسعار والباقات — Pricing & Plans',
    icon: CreditCard,
  },
  media: {
    label: 'Media',
    title: 'Media & Photos',
    icon: ImageIcon,
  },
  videos: {
    label: 'Videos',
    title: 'Videos & VSL Hub',
    icon: Video,
  },
  social: {
    label: 'Social',
    title: 'Social Links & OAuth',
    icon: Share2,
  },
  site: {
    label: 'Site Info',
    title: 'Website Info & Proof',
    icon: FileText,
  },
  colors: {
    label: 'Colors',
    title: 'Brand Color Scheme · تخصيص الألوان',
    icon: Palette,
  },
  settings: {
    label: 'Settings',
    title: 'Admin Settings',
    icon: Settings,
  },
};

/* =========================================================================
   Corbel Styles re-skinned with Qeshawy Modern Growth Lab default palette
   ========================================================================= */
const STYLE = `
.cb{
  --cb-bg:#e4f0ec;--cb-mesh-a:#6ee7b7;--cb-mesh-b:#7dd3fc;--cb-mesh-c:#a7f3d0;
  --cb-glass:linear-gradient(138deg,rgba(255,255,255,.46) 0%,rgba(248,250,252,.24) 54%,rgba(255,255,255,.38) 100%);
  --cb-glass-2:rgba(255,255,255,.56);--cb-glass-3:rgba(255,255,255,.84);--cb-rim:rgba(255,255,255,.78);
  --cb-float:rgba(251,253,253,.78);--cb-surface:rgba(251,253,253,.62);--cb-surface-2:rgba(255,255,255,.46);
  --cb-well:rgba(15,23,42,.06);--cb-line:rgba(15,23,42,.09);--cb-line-2:rgba(15,23,42,.16);
  --cb-shadow:0 1px 1px rgba(255,255,255,.92) inset,0 -1px 1px rgba(2,156,226,.14) inset,0 24px 54px -26px rgba(15,23,42,.28),0 8px 22px -10px rgba(2,156,226,.18);
  --cb-shadow-lift:0 1px 1.5px rgba(255,255,255,.98) inset,0 -1px 1px rgba(2,156,226,.24) inset,0 28px 62px -22px rgba(15,23,42,.34),0 12px 28px -10px rgba(2,156,226,.28);
  --cb-shadow-pop:0 28px 68px -18px rgba(15,23,42,.38),0 2px 8px rgba(15,23,42,.10);
  --cb-text:#0f172a;--cb-muted:#475569;--cb-faint:#64748b;
  --cb-primary:#059669;--cb-primary-2:#34d399;--cb-primary-ink:#047857;--cb-primary-soft:#d1fae5;
  --cb-pill:#0f172a;--cb-on-pill:#f8fafc;--cb-dock:#0f172a;--cb-on-dock:#f8fafc;
  --cb-sky:#bae6fd;--cb-mint:#a7f3d0;--cb-coral:#e2e8f0;--cb-lemon:#fde68a;
  --cb-ocean:#0f172a;--cb-oc-1:#10b981;--cb-oc-2:#38bdf8;--cb-oc-3:#a7f3d0;--cb-sat:1;
  --cb-c1:#059669;--cb-c2:#0ea5e9;--cb-c3:#10b981;--cb-c4:#f59e0b;--cb-c5:#6366f1;
  --cb-hatch:rgba(5,150,105,.22);--cb-hatch-bg:rgba(5,150,105,.05);
  --cb-heat-0:#e2e8f0;--cb-heat-1:#d1fae5;--cb-heat-2:#6ee7b7;--cb-heat-3:#10b981;--cb-heat-4:#047857;
  --cb-up:#047857;--cb-up-soft:#d1fae5;--cb-down:#b91c1c;--cb-down-soft:#fee2e2;
  --cb-warn:#92400e;--cb-warn-soft:#fef3c7;--cb-sea:#0369a1;--cb-sea-soft:#e0f2fe;
  --background:var(--cb-bg);--foreground:var(--cb-text);--muted-foreground:var(--cb-muted);--border:var(--cb-line);--card:var(--cb-float);
  color-scheme:light;color:var(--cb-text);background:var(--cb-bg);
  font-family:'Urbanist','IBM Plex Sans Arabic','Segoe UI',ui-sans-serif,system-ui,-apple-system,sans-serif;
  font-size:14px;font-weight:500;line-height:1.45;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;
}
.cb[data-theme="dark"]{
  --cb-bg:#070e1a;--cb-mesh-a:rgba(16,185,129,.34);--cb-mesh-b:rgba(2,156,226,.32);--cb-mesh-c:rgba(52,211,153,.20);
  --cb-glass:linear-gradient(138deg,rgba(15,25,45,.46) 0%,rgba(10,18,34,.30) 55%,rgba(2,156,226,.09) 100%);
  --cb-glass-2:rgba(24,36,58,.54);--cb-glass-3:rgba(30,45,72,.78);--cb-rim:rgba(148,163,184,.22);
  --cb-float:rgba(15,24,42,.78);--cb-surface:rgba(15,23,42,.62);--cb-surface-2:rgba(255,255,255,.06);
  --cb-well:rgba(255,255,255,.07);--cb-line:rgba(255,255,255,.11);--cb-line-2:rgba(255,255,255,.19);
  --cb-shadow:0 1px 1px rgba(255,255,255,.18) inset,0 -1px 1px rgba(2,156,226,.2) inset,0 26px 58px -24px rgba(0,0,0,.82),0 8px 24px -10px rgba(2,156,226,.24);
  --cb-shadow-lift:0 1px 1.5px rgba(255,255,255,.26) inset,0 -1px 1px rgba(16,185,129,.26) inset,0 32px 66px -20px rgba(0,0,0,.88),0 12px 30px -10px rgba(56,189,248,.32);
  --cb-shadow-pop:0 28px 68px -18px rgba(0,0,0,.82),0 0 0 1px rgba(255,255,255,.12);
  --cb-text:#f1f5f9;--cb-muted:#94a3b8;--cb-faint:#7c8ea6;
  --cb-primary:#34d399;--cb-primary-2:#6ee7b7;--cb-primary-ink:#6ee7b7;--cb-primary-soft:rgba(16,185,129,.16);
  --cb-pill:#f1f5f9;--cb-on-pill:#0f172a;--cb-dock:rgba(15,23,42,.72);--cb-on-dock:#f8fafc;--cb-ocean:rgba(15,41,51,.72);
  --cb-c1:#34d399;--cb-c2:#38bdf8;--cb-c3:#6ee7b7;--cb-c4:#fbbf24;--cb-c5:#a5b4fc;
  --cb-hatch:rgba(52,211,153,.26);--cb-hatch-bg:rgba(52,211,153,.06);
  --cb-heat-0:#152032;--cb-heat-1:#123831;--cb-heat-2:#0f5c49;--cb-heat-3:#10b981;--cb-heat-4:#6ee7b7;
  --cb-up:#6ee7b7;--cb-up-soft:rgba(16,185,129,.15);--cb-down:#fca5a5;--cb-down-soft:rgba(248,113,113,.15);
  --cb-warn:#fcd34d;--cb-warn-soft:rgba(245,158,11,.15);--cb-sea:#7dd3fc;--cb-sea-soft:rgba(14,165,233,.15);
  color-scheme:dark;
}
.cb[data-palette="mono"]{
  --cb-bg:#efefed;--cb-mesh-a:#e1e1de;--cb-mesh-b:#f9f9f7;--cb-mesh-c:#e6e6e3;
  --cb-glass:rgba(255,255,255,.64);--cb-glass-2:rgba(255,255,255,.78);--cb-glass-3:rgba(255,255,255,.94);--cb-rim:rgba(255,255,255,.92);
  --cb-float:#fcfcfb;--cb-surface:#fcfcfb;
  --cb-well:rgba(17,17,17,.06);--cb-line:rgba(17,17,17,.09);--cb-line-2:rgba(17,17,17,.17);
  --cb-shadow:0 1px 0 rgba(255,255,255,.8) inset,0 22px 44px -30px rgba(0,0,0,.22);
  --cb-text:#121212;--cb-muted:#4f4f4c;--cb-faint:#636360;
  --cb-primary:#121212;--cb-primary-2:#a3a39e;--cb-primary-ink:#121212;--cb-primary-soft:#e4e4e1;
  --cb-pill:#121212;--cb-on-pill:#f6f6f4;--cb-dock:#121212;--cb-on-dock:#f6f6f4;
  --cb-sky:#121212;--cb-mint:#ffffff;--cb-lemon:#e2e2de;--cb-coral:#d2d2cd;
  --cb-ocean:#121212;--cb-oc-1:#ffffff;--cb-oc-2:#8e8e89;--cb-oc-3:#cfcfca;
  --cb-c1:#121212;--cb-c2:#b4b4af;--cb-c3:#6a6a66;--cb-c4:#8e8e89;--cb-c5:#c8c8c3;
  --cb-hatch:rgba(0,0,0,.16);--cb-hatch-bg:rgba(0,0,0,.035);
  --cb-heat-0:#e8e8e5;--cb-heat-1:#d0d0cc;--cb-heat-2:#a6a6a1;--cb-heat-3:#696965;--cb-heat-4:#121212;
  --cb-sea:#3f3f3c;--cb-sea-soft:#e4e4e1;--cb-sat:0;
}
.cb[data-palette="mono"][data-theme="dark"]{
  --cb-bg:#0b0b0b;--cb-mesh-a:rgba(255,255,255,.05);--cb-mesh-b:rgba(255,255,255,.025);--cb-mesh-c:rgba(255,255,255,.035);
  --cb-glass:rgba(255,255,255,.045);--cb-glass-2:rgba(255,255,255,.08);--cb-glass-3:#202020;--cb-rim:rgba(255,255,255,.075);
  --cb-float:#1a1a1a;--cb-surface:#161616;
  --cb-well:rgba(255,255,255,.065);--cb-line:rgba(255,255,255,.085);--cb-line-2:rgba(255,255,255,.16);
  --cb-text:#ededeb;--cb-muted:#a9a9a5;--cb-faint:#8e8e8a;
  --cb-primary:#ededeb;--cb-primary-2:#6c6c68;--cb-primary-ink:#ffffff;--cb-primary-soft:rgba(255,255,255,.1);
  --cb-pill:#ededeb;--cb-on-pill:#111111;--cb-dock:rgba(255,255,255,.08);--cb-on-dock:#ededeb;
  --cb-sky:#f0f0ee;--cb-mint:#d6d6d2;--cb-lemon:#c2c2bd;--cb-coral:#ababa6;--cb-ocean:#222222;
  --cb-c1:#ededeb;--cb-c2:#6c6c68;--cb-c3:#a9a9a5;--cb-c4:#8e8e8a;--cb-c5:#c4c4bf;
  --cb-hatch:rgba(255,255,255,.2);--cb-hatch-bg:rgba(255,255,255,.04);
  --cb-heat-0:#1a1a1a;--cb-heat-1:#2e2e2e;--cb-heat-2:#4c4c4a;--cb-heat-3:#8a8a86;--cb-heat-4:#ededeb;
}
.cb[data-palette="ocean"]{
  --cb-bg:#e4ebf0;--cb-mesh-a:#b4d3ef;--cb-mesh-b:#b6e2e6;--cb-mesh-c:#cfe0f3;
  --cb-primary:#0284c7;--cb-primary-2:#7dd3fc;--cb-primary-ink:#0369a1;--cb-primary-soft:#e0f2fe;
  --cb-sky:#9fcbef;--cb-mint:#9fdce0;--cb-lemon:#cfe3f5;--cb-coral:#bae6fd;
  --cb-ocean:#0f3a5c;--cb-oc-1:#9fcbef;--cb-oc-2:#9fdce0;--cb-oc-3:#ffffff;
  --cb-c1:#0284c7;--cb-c2:#38bdf8;--cb-c3:#10b981;--cb-c4:#f59e0b;--cb-c5:#6366f1;
  --cb-hatch:rgba(2,132,199,.22);--cb-hatch-bg:rgba(2,132,199,.05);
  --cb-heat-0:#e3ebef;--cb-heat-1:#cbe1f0;--cb-heat-2:#98c5e5;--cb-heat-3:#5a9bc8;--cb-heat-4:#0369a1;
}
.cb[data-palette="ocean"][data-theme="dark"]{
  --cb-bg:#0a1118;--cb-mesh-a:rgba(60,130,200,.34);--cb-mesh-b:rgba(40,160,170,.24);--cb-mesh-c:rgba(90,140,210,.16);
  --cb-primary:#7dd3fc;--cb-primary-2:#bae6fd;--cb-primary-ink:#bae6fd;--cb-ocean:#1e4c70;
  --cb-heat-0:#172128;--cb-heat-1:#1d3a50;--cb-heat-2:#27597b;--cb-heat-3:#3e83b4;--cb-heat-4:#7dd3fc;
}
.cb[data-palette="sage"]{
  --cb-bg:#e9ebe4;--cb-mesh-a:#cfe3c8;--cb-mesh-b:#e6e2c6;--cb-mesh-c:#c9e2d6;
  --cb-primary:#2f6b4f;--cb-primary-2:#9ccdb2;--cb-primary-ink:#245640;--cb-primary-soft:#dcede3;
  --cb-sky:#bfe0c4;--cb-mint:#a9dcc6;--cb-lemon:#ece2a8;--cb-coral:#e9c9a7;
  --cb-ocean:#234a3a;--cb-oc-1:#bfe0c4;--cb-oc-2:#ece2a8;--cb-oc-3:#ffffff;
  --cb-c1:#2f6b4f;--cb-c2:#9ccdb2;--cb-c3:#5c9a3e;--cb-c4:#d0864f;--cb-c5:#c79a2a;
  --cb-hatch:rgba(47,107,79,.22);--cb-hatch-bg:rgba(47,107,79,.05);
  --cb-heat-0:#e5ebe3;--cb-heat-1:#cfe5d6;--cb-heat-2:#9fcbb0;--cb-heat-3:#5f9e7c;--cb-heat-4:#2f6b4f;
}
.cb[data-palette="sage"][data-theme="dark"]{
  --cb-bg:#0c120f;--cb-mesh-a:rgba(80,160,110,.28);--cb-mesh-b:rgba(200,180,90,.14);--cb-mesh-c:rgba(60,150,130,.2);
  --cb-primary:#8fd1ad;--cb-primary-2:#b9e3c8;--cb-primary-ink:#b9e3c8;--cb-primary-soft:rgba(143,209,173,.15);--cb-ocean:#2a5845;
  --cb-heat-0:#151d18;--cb-heat-1:#1d3a2b;--cb-heat-2:#295c43;--cb-heat-3:#3f8d64;--cb-heat-4:#8fd1ad;
}
@layer components{
.cb *,.cb *::before,.cb *::after{box-sizing:border-box}
.cb button{cursor:pointer}
.cb :focus-visible{outline:2px solid var(--cb-text);outline-offset:2px}
.cb ::selection{background:var(--cb-mint);color:#0f172a}
.cb-muted{color:var(--cb-muted)}.cb-faint{color:var(--cb-faint)}
.cb-pane,.cb-card{
  position:relative;min-width:0;border-radius:22px;overflow:hidden;
  background:var(--cb-glass);
  backdrop-filter:blur(24px) saturate(210%) contrast(103%);
  -webkit-backdrop-filter:blur(24px) saturate(210%) contrast(103%);
  box-shadow:inset 0 0 0 1px var(--cb-rim),var(--cb-shadow);
  transition:transform .34s cubic-bezier(.16,1,.3,1),box-shadow .34s cubic-bezier(.16,1,.3,1),background-color .25s ease;
}
.cb-pane::before,.cb-card::before{
  content:'';position:absolute;inset:-2px auto -2px 0;width:40%;pointer-events:none;z-index:0;
  background:linear-gradient(90deg,transparent 0%,rgba(255,255,255,.28) 50%,transparent 100%);
  animation:cb-glass-flow 12s cubic-bezier(.4,0,.2,1) infinite;
}
.cb[data-theme="dark"] .cb-pane::before,.cb[data-theme="dark"] .cb-card::before{
  background:linear-gradient(90deg,transparent 0%,rgba(56,189,248,.13) 50%,transparent 100%);
}
/* Interactive diagonal hover light-sweep (shining effect) on dashboard panels & cards */
.cb-pane::after,.cb-card::after,.cb-tile::after,.cb-ocean::after{
  content:'';position:absolute;inset:-14% auto -14% 0;width:50%;pointer-events:none;z-index:3;
  background:linear-gradient(105deg,transparent 0%,rgba(255,255,255,.14) 24%,rgba(255,255,255,.72) 48%,rgba(2,156,226,.22) 58%,transparent 100%);
  transform:translate3d(-165%,0,0) skewX(-22deg);
  opacity:0;
  transition:transform .82s cubic-bezier(.22,1,.36,1),opacity .26s ease;
}
.cb[data-theme="dark"] .cb-pane::after,.cb[data-theme="dark"] .cb-card::after,.cb-ocean::after{
  background:linear-gradient(105deg,transparent 0%,rgba(56,189,248,.11) 24%,rgba(248,250,252,.28) 48%,rgba(16,185,129,.22) 60%,transparent 100%);
}
.cb-tile,.cb-ocean{position:relative;overflow:hidden}
.cb-pane > *,.cb-card > *,.cb-tile > *,.cb-ocean > *{position:relative;z-index:1}
@media (hover:hover){
  .cb-pane:hover::after,.cb-card:hover::after,.cb-tile:hover::after,.cb-ocean:hover::after{
    transform:translate3d(265%,0,0) skewX(-22deg);opacity:1;
  }
  .cb-card:hover{transform:translate3d(0,-3px,0);box-shadow:inset 0 0 0 1px rgba(2,156,226,.38),var(--cb-shadow-lift)}
  .cb-pane:hover{box-shadow:inset 0 0 0 1px rgba(2,156,226,.32),var(--cb-shadow-lift)}
}
@keyframes cb-glass-flow{
  0%{transform:translate3d(-135%,0,0) skewX(-18deg);opacity:0}
  18%{opacity:.6}
  58%{opacity:.26}
  100%{transform:translate3d(240%,0,0) skewX(-18deg);opacity:0}
}
.cb-float{
  background:var(--cb-float);
  backdrop-filter:blur(26px) saturate(200%);
  -webkit-backdrop-filter:blur(26px) saturate(200%);
  box-shadow:var(--cb-shadow-pop),inset 0 0 0 1px var(--cb-rim);
}
@media (prefers-reduced-motion:reduce){
  .cb-pane::before,.cb-card::before,.cb-pane::after,.cb-card::after,.cb-tile::after,.cb-ocean::after{animation:none;display:none}
  .cb-card,.cb-card:hover{transition:none;transform:none}
}
.cb-well{background:var(--cb-well)}
.cb-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:40px;padding:0 16px;border-radius:999px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);font-weight:600;font-size:13.5px;white-space:nowrap;transition:background-color .2s,color .2s}
.cb-btn:hover{background:var(--cb-glass-3)}
.cb-btn-ink{background:var(--cb-pill);color:var(--cb-on-pill);box-shadow:none}
.cb-btn-ink:hover{background:color-mix(in srgb,var(--cb-pill) 84%,var(--cb-primary))}
.cb-btn-emerald{background:#10b981;color:#0f172a;box-shadow:none}
.cb-btn-emerald:hover{background:#059669;color:#ffffff}
.cb-btn-ghost{background:transparent;box-shadow:none;color:var(--cb-muted)}
.cb-btn-ghost:hover{background:var(--cb-well);color:var(--cb-text)}
.cb-btn-sm{height:34px;padding:0 13px;font-size:12.5px}
.cb-input{width:100%;height:40px;padding:0 14px;border:0;border-radius:14px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);color:var(--cb-text);font:inherit;transition:box-shadow .2s}
.cb-textarea{width:100%;padding:10px 14px;border:0;border-radius:14px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);color:var(--cb-text);font:inherit;transition:box-shadow .2s;resize:vertical}
.cb-input::placeholder,.cb-textarea::placeholder{color:var(--cb-faint)}
.cb-input:focus,.cb-textarea:focus{outline:none;box-shadow:inset 0 0 0 1.5px var(--cb-primary)}
.cb-av{display:inline-grid;place-items:center;flex:none;border-radius:50%;font-weight:700;letter-spacing:.02em;
  background:hsl(var(--h) calc(62% * var(--cb-sat)) 88%);color:hsl(var(--h) calc(45% * var(--cb-sat)) 24%)}
.cb[data-theme="dark"] .cb-av{background:hsl(var(--h) calc(32% * var(--cb-sat)) 28%);color:hsl(var(--h) calc(80% * var(--cb-sat)) 88%)}
.cb-delta{display:inline-flex;align-items:center;gap:2px;height:20px;padding:0 7px 0 5px;border-radius:999px;background:var(--cb-up-soft);color:var(--cb-up);font-size:11px;font-weight:700}
.cb-delta.is-down{background:var(--cb-down-soft);color:var(--cb-down)}
.cb-delta.is-down svg{transform:rotate(180deg)}
.cb-tile{
  --cb-text:#0f172a;--cb-muted:rgba(15,23,42,.76);--cb-faint:rgba(15,23,42,.68);
  --cb-well:rgba(15,23,42,.08);--cb-line:rgba(15,23,42,.12);--cb-line-2:rgba(15,23,42,.2);
  --cb-surface:rgba(255,255,255,.72);--cb-up:#047857;--cb-up-soft:rgba(255,255,255,.62);--cb-down:#991b1b;--cb-down-soft:rgba(255,255,255,.62);
  --cb-primary:#0f172a;--cb-primary-ink:#0f172a;--cb-c1:#0f172a;--cb-c2:rgba(15,23,42,.3);--cb-c3:#0f172a;--cb-rim:rgba(255,255,255,.45);
  color:var(--cb-text);border-radius:22px;
}
.cb-sky{background:var(--cb-sky)}.cb-mint{background:var(--cb-mint)}.cb-lemon{background:var(--cb-lemon)}.cb-coral{background:var(--cb-coral)}
.cb-ocean,.cb[data-palette="mono"]:not([data-theme="dark"]) .cb-sky{
  --cb-text:#f8fafc;--cb-muted:rgba(248,250,252,.78);--cb-faint:rgba(248,250,252,.7);
  --cb-well:rgba(255,255,255,.12);--cb-line:rgba(255,255,255,.14);--cb-line-2:rgba(255,255,255,.24);
  --cb-surface:var(--cb-ocean);--cb-up:#6ee7b7;--cb-up-soft:rgba(110,231,183,.16);--cb-down:#fca5a5;--cb-down-soft:rgba(252,165,165,.16);
  --cb-primary:#f8fafc;--cb-primary-ink:#f8fafc;--cb-c1:var(--cb-oc-1);--cb-c2:var(--cb-oc-2);--cb-c4:var(--cb-oc-3);--cb-rim:rgba(255,255,255,.1);
  color:var(--cb-text);
}
.cb-ocean{background:var(--cb-ocean);border-radius:22px}
.cb-hatch{background:repeating-linear-gradient(-45deg,var(--cb-hatch) 0 2px,transparent 2px 7px),var(--cb-hatch-bg)}
.cb-hatch-fc{border:1.5px dashed color-mix(in srgb,var(--cb-primary) 50%,transparent);background:repeating-linear-gradient(-45deg,color-mix(in srgb,var(--cb-hatch) 55%,transparent) 0 2px,transparent 2px 7px)}
.cb-lens{background:linear-gradient(180deg,var(--cb-primary-2),var(--cb-primary) 42%,var(--cb-primary-ink));box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
.cb-lens.is-fc{background:repeating-linear-gradient(-45deg,rgba(255,255,255,.28) 0 2px,transparent 2px 7px),linear-gradient(180deg,var(--cb-primary-2),var(--cb-primary))}
.cb-tip{background:var(--cb-pill);color:var(--cb-on-pill);box-shadow:var(--cb-shadow-pop)}
.cb-tip .is-up{color:#34d399}.cb-tip .is-down{color:#fca5a5}
.cb[data-theme="dark"] .cb-tip .is-up{color:#059669}.cb[data-theme="dark"] .cb-tip .is-down{color:#dc2626}
.cb-mesh i{position:absolute;border-radius:50%;filter:blur(64px);opacity:.9}
.cb-mesh i:nth-child(1){width:62vmax;height:62vmax;left:-18vmax;top:-24vmax;background:radial-gradient(closest-side,var(--cb-mesh-a),transparent);animation:cb-drift-a 26s ease-in-out infinite alternate}
.cb-mesh i:nth-child(2){width:70vmax;height:70vmax;right:-24vmax;bottom:-30vmax;background:radial-gradient(closest-side,var(--cb-mesh-b),transparent);animation:cb-drift-b 32s ease-in-out infinite alternate}
.cb-mesh i:nth-child(3){width:46vmax;height:46vmax;right:8vmax;top:-16vmax;background:radial-gradient(closest-side,var(--cb-mesh-c),transparent);animation:cb-drift-c 22s ease-in-out infinite alternate}
@keyframes cb-drift-a{to{transform:translate3d(8vmax,6vmax,0) scale(1.08)}}
@keyframes cb-drift-b{to{transform:translate3d(-7vmax,-5vmax,0) scale(1.1)}}
@keyframes cb-drift-c{to{transform:translate3d(-6vmax,7vmax,0) scale(.92)}}
.cb-ping::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1.5px solid currentColor;opacity:0;animation:cb-ping 2.2s cubic-bezier(.2,.6,.3,1) infinite}
@keyframes cb-ping{0%{transform:scale(.4);opacity:.9}80%,100%{transform:scale(1.5);opacity:0}}
.cb-dock-btn{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;opacity:.76;transition:opacity .2s,background-color .2s}
.cb-dock-btn:hover,.cb-dock-btn:focus-visible,.cb-dock-btn[aria-current="page"],.cb-dock-btn[aria-expanded="true"]{opacity:1;background:rgba(255,255,255,.14)}
.cb-dock-btn:focus-visible{outline-color:var(--cb-on-dock)}
.cb-dock-btn[aria-current="page"]::after{content:'';position:absolute;right:3px;top:50%;width:5px;height:5px;margin-top:-2.5px;border-radius:50%;background:#10b981}
.cb-tipr{position:absolute;left:calc(100% + 14px);top:50%;translate:0 -50%;padding:6px 10px;border-radius:10px;background:var(--cb-float);color:var(--cb-text);box-shadow:var(--cb-shadow-pop);font-size:12.5px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .18s}
.cb-dock-btn:hover .cb-tipr,.cb-dock-btn:focus-visible .cb-tipr{opacity:1}
@media (max-width:1023.98px){
  .cb-dock-btn[aria-current="page"]::after{right:auto;left:50%;top:auto;bottom:3px;margin:0 0 0 -2.5px}
  .cb-tipr{display:none}
}
.cb-scroll{scrollbar-width:thin;scrollbar-color:var(--cb-line-2) transparent}
.cb-noscroll{scrollbar-width:none}.cb-noscroll::-webkit-scrollbar{display:none}
.cb-row{transition:background-color .15s}
.cb-row:hover{background:var(--cb-surface-2)}
@media (prefers-reduced-motion:reduce){.cb-mesh i,.cb-ping::after{animation:none}}
}
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
`;

/* =========================================================================
   Corbel Shared Primitives
   ========================================================================= */
function QeshawyMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle
        cx="11.2"
        cy="11.2"
        r="6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
      />
      <path
        d="M15.8 15.8L20 20"
        stroke="#10B981"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function useMedia(query: string) {
  const [match, setMatch] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatch(mq.matches);
    const fn = () => setMatch(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, [query]);
  return match;
}

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e) setSize({ w: e.contentRect.width, h: e.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

function Count({
  value,
  format,
  duration = 1.1,
  delay = 0,
  className,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => format(v));
  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, {
      duration,
      delay,
      ease: [0.33, 1, 0.68, 1],
    });
    return () => c.stop();
  }, [value, duration, delay, reduce, mv]);
  return <motion.span className={className}>{text}</motion.span>;
}

function Delta({ v, points = false }: { v: number; points?: boolean }) {
  const down = v < 0;
  const txt = points
    ? `${Math.abs(v * 100).toFixed(1)} pt`
    : `${Math.abs(v * 100).toFixed(1)}%`;
  return (
    <span className={`cb-delta ${down ? 'is-down' : ''}`}>
      <ArrowUp size={12} strokeWidth={2.4} aria-hidden="true" />
      <span className="sr-only">{down ? 'down ' : 'up '}</span>
      {txt}
    </span>
  );
}

function InfoDot({ text }: { text: string }) {
  return (
    <span
      className="cb-faint inline-grid place-items-center rounded-full"
      tabIndex={0}
      role="note"
      aria-label={text}
      title={text}
    >
      <Info size={14} aria-hidden="true" />
    </span>
  );
}

function Segmented<T extends string>({
  items,
  value,
  onChange,
  label,
  small = false,
  tabs = false,
  counts,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  small?: boolean;
  tabs?: boolean;
  counts?: Partial<Record<T, number>>;
}) {
  const i = Math.max(
    0,
    items.findIndex((x) => x.id === value)
  );
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const n = (i + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length;
    const next = items[n];
    if (!next) return;
    onChange(next.id);
    const btn = e.currentTarget.querySelectorAll('button')[n];
    btn?.focus();
  };
  return (
    <div
      role={tabs ? 'tablist' : 'group'}
      aria-label={label}
      onKeyDown={onKey}
      className="cb-well relative inline-grid auto-cols-fr grid-flow-col rounded-full p-[3px]"
    >
      <span
        className="pointer-events-none absolute inset-y-[3px] left-[3px]"
        style={{ width: `calc((100% - 6px) / ${items.length})` }}
        aria-hidden="true"
      >
        <motion.span
          className="block h-full rounded-full bg-[var(--cb-glass-3)] shadow-[0_2px_8px_rgba(15,23,42,.1)] [.cb[data-theme=dark]_&]:bg-white/15"
          initial={false}
          animate={{ x: `${i * 100}%` }}
          transition={{ duration: 0.5, ease: EXPO }}
        />
      </span>
      {items.map((it) => {
        const on = it.id === value;
        const n = counts?.[it.id];
        return (
          <button
            key={it.id}
            type="button"
            role={tabs ? 'tab' : undefined}
            aria-selected={tabs ? on : undefined}
            aria-pressed={tabs ? undefined : on}
            tabIndex={tabs && !on ? -1 : 0}
            onClick={() => onChange(it.id)}
            className={`relative z-[1] inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold transition-colors ${
              small ? 'h-7 px-[11px] text-xs' : 'h-8 px-3.5 text-[12.5px]'
            } ${on ? '' : 'cb-muted hover:text-[var(--cb-text)]'}`}
          >
            {it.label}
            {n !== undefined && (
              <span
                className={`min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold leading-[18px] transition-colors ${
                  on
                    ? 'bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]'
                    : 'cb-well cb-faint'
                }`}
              >
                {n}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface PillItem<T extends string> {
  id: T;
  label: string;
  count?: number;
  trail?: ReactNode;
  attrs?: ButtonHTMLAttributes<HTMLButtonElement>;
  current?: boolean;
  sr?: string;
}

function PillTabs<T extends string>({
  items,
  value,
  onSelect,
  label,
  variant,
}: {
  items: PillItem<T>[];
  value: T | null;
  onSelect: (v: T) => void;
  label: string;
  variant: 'ink' | 'glass';
}) {
  const track = useRef<HTMLDivElement>(null);
  const l = useMotionValue(0);
  const r = useMotionValue(0);
  const t = useMotionValue(0);
  const b = useMotionValue(0);
  const op = useMotionValue(0);
  const clip = useTransform(
    [l, r, t, b],
    ([a, c, d, e]) => `inset(${d}px ${c}px ${e}px ${a}px round 999px)`
  );
  const prev = useRef<[number, number] | null>(null);
  const reduce = useReducedMotion();
  const place = useCallback(
    (animated: boolean) => {
      const box = track.current;
      if (!box) return;
      const el = value
        ? box.querySelector<HTMLElement>(`[data-tab="${value}"]`)
        : null;
      if (!el || !el.offsetWidth) {
        animate(op, 0, { duration: 0.2 });
        prev.current = null;
        return;
      }
      const W = box.scrollWidth;
      const H = box.offsetHeight;
      const L0 = el.offsetLeft;
      const R0 = W - (el.offsetLeft + el.offsetWidth);
      t.set(el.offsetTop);
      b.set(H - (el.offsetTop + el.offsetHeight));
      const p = prev.current;
      prev.current = [L0, R0];
      if (!animated || reduce || !p) {
        l.set(L0);
        r.set(R0);
        animate(op, 1, { duration: p || !animated ? 0 : 0.25 });
        return;
      }
      animate(op, 1, { duration: 0.2 });
      const right = L0 > p[0];
      animate(l, L0, {
        duration: right ? 0.55 : 0.36,
        ease: right ? IN_OUT : [0.22, 1, 0.36, 1],
      });
      animate(r, R0, {
        duration: right ? 0.36 : 0.55,
        ease: right ? [0.22, 1, 0.36, 1] : IN_OUT,
      });
    },
    [value, reduce, l, r, t, b, op]
  );
  useLayoutEffect(() => {
    place(true);
  }, [place]);
  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(box);
    return () => ro.disconnect();
  }, [place]);

  const ink = variant === 'ink';
  const labelRow = (copy: boolean) =>
    items.map((it) => {
      const on = it.id === value;
      const inner = (
        <>
          {it.label}
          {it.count !== undefined ? (
            <span
              className={`min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold leading-4 ${
                copy
                  ? ink
                    ? 'bg-white/20 [.cb[data-theme=dark]_&]:bg-black/15'
                    : 'cb-well'
                  : 'cb-well'
              }`}
            >
              {it.count}
            </span>
          ) : null}
          {it.trail}
          {!copy && it.sr ? <span className="sr-only">{it.sr}</span> : null}
        </>
      );
      const cls = `inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-semibold ${
        ink ? 'px-4 py-2.5 text-[13.5px]' : 'px-[15px] py-2 text-[13.5px]'
      }`;
      return copy ? (
        <span key={it.id} className={cls}>
          {inner}
        </span>
      ) : (
        <button
          key={it.id}
          type="button"
          data-tab={it.id}
          aria-current={(it.current ?? on) ? 'page' : undefined}
          {...it.attrs}
          onClick={() => onSelect(it.id)}
          className={`${cls} relative z-[1] transition-colors ${
            ink
              ? on
                ? ''
                : 'hover:bg-[var(--cb-well)]'
              : on
                ? ''
                : 'cb-muted hover:text-[var(--cb-text)]'
          }`}
        >
          {inner}
        </button>
      );
    });

  return (
    <nav
      aria-label={label}
      className={`cb-noscroll min-w-0 max-w-full overflow-x-auto rounded-full ${
        ink
          ? 'bg-[var(--cb-glass)] shadow-[inset_0_0_0_1px_var(--cb-rim)]'
          : 'bg-[var(--cb-glass)] shadow-[inset_0_0_0_1px_var(--cb-rim),var(--cb-shadow)] backdrop-blur-md'
      }`}
    >
      <div ref={track} className="relative flex w-max gap-0.5 p-1">
        {labelRow(false)}
        <motion.span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[2] flex gap-0.5 p-1 ${
            ink
              ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
              : 'bg-[var(--cb-glass-3)] [.cb[data-theme=dark]_&]:bg-white/15'
          }`}
          style={{ clipPath: clip, opacity: op }}
        >
          {labelRow(true)}
        </motion.span>
      </div>
    </nav>
  );
}

function RiseTitle({ text }: { text: string }) {
  const hasArabic = /[\u0600-\u06FF]/.test(text);
  if (hasArabic) {
    const segments = text.split(' — ');
    return (
      <h1
        aria-label={text}
        className="flex flex-wrap items-baseline gap-x-2.5 text-[24px] font-bold leading-[1.2] tracking-normal lg:text-[clamp(24px,2.1vw,34px)]"
      >
        {segments.map((seg, idx) => {
          const segArabic = /[\u0600-\u06FF]/.test(seg);
          return (
            <React.Fragment key={`${text}-${idx}`}>
              <span className="inline-block overflow-hidden pb-[.12em] align-top -mb-[.12em]">
                <motion.span
                  dir={segArabic ? 'rtl' : 'ltr'}
                  className="inline-block"
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.65, ease: EXPO, delay: idx * 0.08 }}
                >
                  {seg}
                </motion.span>
              </span>
              {idx < segments.length - 1 && (
                <span aria-hidden="true" className="cb-muted font-normal">
                  —
                </span>
              )}
            </React.Fragment>
          );
        })}
      </h1>
    );
  }

  const words = text.split(' ');
  let n = 0;
  return (
    <h1
      aria-label={text}
      className="whitespace-nowrap text-[26px] font-semibold leading-[1.06] tracking-[-0.025em] lg:text-[clamp(26px,2.3vw,36px)]"
    >
      {words.map((w, wi) => (
        <span key={`${text}-${wi}`} aria-hidden="true">
          <span className="inline-block overflow-hidden pb-[.08em] align-top -mb-[.08em]">
            {[...w].map((c, ci) => {
              const d = n++ * 0.016;
              return (
                <motion.span
                  key={ci}
                  className="inline-block"
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.72, ease: EXPO, delay: d }}
                >
                  {c}
                </motion.span>
              );
            })}
          </span>
          {wi < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </h1>
  );
}

function Odometer({ value }: { value: number }) {
  const s = num(value);
  return (
    <span
      className="inline-flex h-[1.3em] overflow-hidden leading-[1.3]"
      aria-hidden="true"
    >
      {[...s].map((ch, i) =>
        /\d/.test(ch) ? (
          <span
            key={s.length - i}
            className="inline-block h-[1.3em] w-[.6em] overflow-hidden text-center"
          >
            <motion.span
              className="flex flex-col"
              initial={false}
              animate={{ y: `${-Number(ch) * 1.3}em` }}
              transition={{ duration: 0.85, ease: EXPO }}
            >
              {'0123456789'.split('').map((d) => (
                <span key={d} className="h-[1.3em]">
                  {d}
                </span>
              ))}
            </motion.span>
          </span>
        ) : (
          <span key={`s${s.length - i}`}>{ch}</span>
        )
      )}
    </span>
  );
}

function Land({
  i = 0,
  className = '',
  children,
  as = 'section',
  label,
}: {
  i?: number;
  className?: string;
  children: ReactNode;
  as?: 'section' | 'div';
  label?: string;
}) {
  const Comp = as === 'section' ? motion.section : motion.div;
  return (
    <Comp
      aria-label={label}
      className={className}
      initial={{ opacity: 0, y: 24, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: EXPO, delay: 0.04 + i * 0.06 }}
    >
      {children}
    </Comp>
  );
}

function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => closeRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            className="absolute inset-0 bg-[rgba(15,23,42,.34)] backdrop-blur-[6px] [.cb[data-theme=dark]_&]:bg-black/65"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === 'string' ? title : 'Editor'}
            className="cb-float absolute bottom-3 right-3 top-3 flex w-[min(520px,calc(100vw-24px))] flex-col overflow-hidden rounded-[28px] max-sm:inset-0 max-sm:w-full max-sm:rounded-none"
            initial={{ x: '105%' }}
            animate={{ x: 0 }}
            exit={{ x: '105%' }}
            transition={{ duration: 0.5, ease: EXPO }}
          >
            <div className="flex items-center gap-2.5 border-b border-[var(--cb-line)] px-[22px] py-5">
              <h2 className="text-[20px] font-bold tracking-[-0.02em] truncate">
                {title}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="cb-muted ml-auto grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="cb-scroll grid flex-1 content-start gap-4 overflow-y-auto p-[22px]">
              {children}
            </div>
            {footer && (
              <div className="flex items-center justify-end gap-2 border-t border-[var(--cb-line)] px-[22px] py-3.5 max-sm:pb-[max(14px,env(safe-area-inset-bottom))]">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* =========================================================================
   Corbel Dashboard Widgets (KpiTile, Gauge, ReachChart, Heatmap, Donut)
   ========================================================================= */
function KpiTile({
  i,
  tone,
  label,
  tip,
  value,
  format,
  delta,
  points,
  compareLabel = 'vs last month',
  testId,
  more,
  onMore,
  children,
}: {
  i: number;
  tone: 'sky' | 'mint' | 'lemon' | 'coral';
  label: string;
  tip: string;
  value: number;
  format: (n: number) => string;
  delta: number;
  points?: boolean;
  compareLabel?: string;
  testId?: string;
  more: string;
  onMore: () => void;
  children: ReactNode;
}) {
  return (
    <motion.article
      data-testid={testId}
      className={`cb-tile cb-${tone} grid min-w-0 gap-3 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: BACK, delay: 0.18 + i * 0.07 }}
      whileHover={{ y: -3, transition: { duration: 0.4, ease: BACK } }}
    >
      <h2 className="cb-muted flex items-center gap-1.5 text-[12.5px] font-semibold">
        {label} <InfoDot text={tip} />
      </h2>
      <div className="flex items-end justify-between gap-3">
        <div className="grid min-w-0 gap-2">
          <p className="whitespace-nowrap text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">
            <Count value={value} format={format} duration={0.85} delay={0.15} />
          </p>
          <p className="cb-faint flex flex-wrap items-center gap-1.5 text-[12.5px]">
            <Delta v={delta} points={points} />
            <span className="max-sm:hidden">{compareLabel}</span>
          </p>
        </div>
        <div
          className="flex h-11 w-[84px] flex-none items-end justify-end max-sm:hidden"
          aria-hidden="true"
        >
          {children}
        </div>
      </div>
      <button
        type="button"
        onClick={onMore}
        className="cb-muted inline-flex w-full items-center gap-1.5 border-t border-dashed border-[var(--cb-line-2)] pt-2.5 text-left text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current max-sm:text-xs"
      >
        {more}
      </button>
    </motion.article>
  );
}

function MiniBars({ values, delay }: { values: number[]; delay: number }) {
  const max = Math.max(...values, 1);
  return (
    <span className="flex h-[42px] items-stretch gap-[5px]">
      {values.map((v, i) => (
        <span
          key={i}
          className="cb-well relative w-[13px] overflow-hidden rounded-[5px]"
        >
          <motion.span
            className="absolute inset-0 rounded-[5px]"
            style={{
              background:
                i === values.length - 1 ? 'var(--cb-primary)' : 'var(--cb-c2)',
            }}
            initial={{ y: '100%' }}
            animate={{ y: `${fillY(v * 0.92, max)}%` }}
            transition={{ duration: 0.95, ease: EXPO, delay: delay + i * 0.08 }}
          />
        </span>
      ))}
    </span>
  );
}

function Spark({ series, delay }: { series: number[]; delay: number }) {
  const id = useId().replace(/:/g, '');
  const pts = series.slice(-8);
  const lo = Math.min(...pts) * 0.9;
  const hi = Math.max(...pts, lo + 1);
  const xy = pts.map(
    (v, i) => [4 + i * (76 / 7), 34 - ((v - lo) / (hi - lo)) * 28] as const
  );
  const line = xy
    .map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
  const end = xy[xy.length - 1] ?? [80, 20];
  return (
    <svg viewBox="0 0 84 40" className="h-10 w-[84px] overflow-visible">
      <defs>
        <linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1">
          <stop
            offset="0"
            style={{ stopColor: 'var(--cb-c1)', stopOpacity: 0.28 }}
          />
          <stop
            offset="1"
            style={{ stopColor: 'var(--cb-c1)', stopOpacity: 0 }}
          />
        </linearGradient>
      </defs>
      <motion.path
        d={`${line} L80 40 L4 40 Z`}
        fill={`url(#${id}g)`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: delay + 0.5 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke="var(--cb-c1)"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, ease: IN_OUT, delay }}
      />
      <motion.circle
        cx={end[0]}
        cy={end[1]}
        r={3.2}
        fill="var(--cb-surface)"
        stroke="var(--cb-c1)"
        strokeWidth={2.2}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, ease: BACK, delay: delay + 1.0 }}
      />
    </svg>
  );
}

function MiniRing({ share, delay }: { share: number; delay: number }) {
  return (
    <span className="relative h-[46px] w-[46px]">
      <svg viewBox="0 0 44 44" className="h-full w-full -rotate-90">
        <circle
          cx="22"
          cy="22"
          r="17"
          fill="none"
          strokeWidth={5}
          stroke="var(--cb-well)"
        />
        <motion.circle
          cx="22"
          cy="22"
          r="17"
          fill="none"
          strokeWidth={5}
          stroke="var(--cb-c3)"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: share }}
          transition={{ duration: 1.3, ease: IN_OUT, delay }}
        />
      </svg>
      <b className="absolute inset-0 grid place-items-center text-[11px] font-semibold">
        <Count
          value={share * 100}
          format={(n) => `${Math.round(n)}%`}
          duration={1.3}
          delay={delay}
        />
      </b>
    </span>
  );
}

function Equaliser({ values, delay }: { values: number[]; delay: number }) {
  return (
    <span className="flex h-[42px] items-stretch gap-[3px]">
      {values.map((v, i) => (
        <span
          key={i}
          className="cb-well relative w-[5px] overflow-hidden rounded-[3px]"
        >
          <motion.span
            className="absolute inset-0 rounded-[3px]"
            style={{
              background:
                i === values.length - 1 ? 'var(--cb-primary)' : 'var(--cb-c2)',
            }}
            initial={{ y: '100%' }}
            animate={{ y: `${fillY(v, 1)}%` }}
            transition={{ duration: 0.85, ease: EXPO, delay: delay + i * 0.04 }}
          />
        </span>
      ))}
    </span>
  );
}

const TICKS = 31;
const GAUGE_ARC = 'M30 125 A90 90 0 0 1 210 125';
const TICK_LINES = Array.from({ length: TICKS }, (_, i) => {
  const a = Math.PI - (i / (TICKS - 1)) * Math.PI;
  const r1 = 104;
  const r2 = i % 5 === 0 ? 113 : 109;
  return {
    x1: 120 + r1 * Math.cos(a),
    y1: 125 - r1 * Math.sin(a),
    x2: 120 + r2 * Math.cos(a),
    y2: 125 - r2 * Math.sin(a),
  };
});

function Gauge({ score, scoreD }: { score: number; scoreD: number }) {
  const id = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const v = useMotionValue(0);
  const first = useRef(true);
  useEffect(() => {
    if (reduce) {
      v.set(score);
      return;
    }
    const c = animate(v, score, {
      duration: 1.5,
      delay: first.current ? 0.35 : 0,
      ease: IN_OUT,
    });
    first.current = false;
    return () => c.stop();
  }, [score, reduce, v]);
  const len = useTransform(v, (x) => x / 100);
  const kx = useTransform(
    v,
    (x) => 120 + 90 * Math.cos(Math.PI - (x / 100) * Math.PI)
  );
  const ky = useTransform(
    v,
    (x) => 125 - 90 * Math.sin(Math.PI - (x / 100) * Math.PI)
  );
  const txt = useTransform(v, (x) => String(Math.round(x)));
  const [lit, setLit] = useState(-1);
  useMotionValueEvent(v, 'change', (x) => {
    const n = x > 0.5 ? Math.round((x / 100) * (TICKS - 1)) : -1;
    setLit((p) => (p === n ? p : n));
  });
  return (
    <div className="relative mx-auto mt-0.5 w-full max-w-[290px]">
      <svg
        viewBox="0 0 240 136"
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label={`Growth score ${score} of 100`}
      >
        <defs>
          <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" style={{ stopColor: 'var(--cb-c2)' }} />
            <stop offset=".55" style={{ stopColor: 'var(--cb-c1)' }} />
            <stop offset="1" style={{ stopColor: 'var(--cb-c4)' }} />
          </linearGradient>
        </defs>
        <g>
          {TICK_LINES.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="var(--cb-primary)"
              strokeWidth={2}
              strokeLinecap="round"
              style={{
                opacity: i <= lit ? 0.85 : 0.16,
                transition: 'opacity .25s',
              }}
            />
          ))}
        </g>
        <path
          d={GAUGE_ARC}
          fill="none"
          stroke="var(--cb-well)"
          strokeWidth={16}
          strokeLinecap="round"
        />
        <motion.path
          d={GAUGE_ARC}
          fill="none"
          stroke={`url(#${id}g)`}
          strokeWidth={16}
          strokeLinecap="round"
          style={{ pathLength: len }}
        />
        <motion.circle
          r={10}
          cx={kx}
          cy={ky}
          fill="var(--cb-surface)"
          stroke="var(--cb-primary)"
          strokeWidth={3}
        />
        <motion.circle r={4} cx={kx} cy={ky} fill="var(--cb-primary)" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid justify-items-center gap-0.5">
        <p className="flex items-center gap-1.5">
          <motion.b className="text-[34px] font-semibold leading-none tracking-[-0.035em]">
            {txt}
          </motion.b>
          <span className={`cb-delta ${scoreD < 0 ? 'is-down' : ''}`}>
            <ArrowUp size={12} strokeWidth={2.4} aria-hidden="true" />
            {scoreD >= 0 ? '+' : '−'}
            {Math.abs(scoreD)}
          </span>
        </p>
        <small className="cb-faint text-xs">of 100 Growth Index</small>
      </div>
    </div>
  );
}

function ChartExportControl({
  chartId,
  chartLabel,
  busy,
  darkSurface = false,
  onExport,
}: {
  chartId: AnalyticsChartId;
  chartLabel: string;
  busy?: boolean;
  darkSurface?: boolean;
  onExport: (chartId: AnalyticsChartId, format: AnalyticsExportFormat) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        disabled={busy}
        data-testid={`export-chart-${chartId}-btn`}
        aria-label={`Export ${chartLabel} chart`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[11.5px] font-semibold transition-colors ${
          darkSurface
            ? 'border border-white/15 bg-white/10 text-white hover:bg-white/20'
            : 'border border-[var(--cb-line)] bg-[var(--cb-surface-2)] text-[var(--cb-text)] hover:bg-[var(--cb-well)]'
        }`}
      >
        <Download size={12} aria-hidden="true" />
        <span>{busy ? 'Exporting…' : 'Export'}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={`${chartLabel} export formats`}
            className="cb-float absolute right-0 top-[calc(100%+6px)] z-40 w-[156px] rounded-[14px] p-1 text-[var(--cb-text)]"
            initial={{ opacity: 0, y: -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -3, scale: 0.97 }}
            transition={{ duration: 0.16, ease: EXPO }}
          >
            <button
              type="button"
              role="menuitem"
              data-testid={`export-chart-${chartId}-png`}
              onClick={() => {
                setOpen(false);
                onExport(chartId, 'png');
              }}
              className="flex w-full items-center justify-between rounded-[10px] px-2.5 py-2 text-left text-xs font-semibold transition-colors hover:bg-[var(--cb-well)]"
            >
              <span>PNG Image</span>
              <span className="cb-faint font-mono text-[10px]">2x</span>
            </button>
            <button
              type="button"
              role="menuitem"
              data-testid={`export-chart-${chartId}-svg`}
              onClick={() => {
                setOpen(false);
                onExport(chartId, 'svg');
              }}
              className="flex w-full items-center justify-between rounded-[10px] px-2.5 py-2 text-left text-xs font-semibold transition-colors hover:bg-[var(--cb-well)]"
            >
              <span>SVG Vector</span>
              <span className="cb-faint font-mono text-[10px]">.svg</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AudienceChart({
  chart,
  dateRange,
  periodCaption,
  compareLabel,
  year,
  onYearChange,
  exportSlot,
}: {
  chart: FilteredAnalyticsResult['chart'];
  dateRange: AnalyticsDateRange;
  periodCaption: string;
  compareLabel: string;
  year: 'cur' | 'prev';
  onYearChange: (year: 'cur' | 'prev') => void;
  exportSlot?: ReactNode;
}) {
  const count = Math.max(1, chart.labels.length);
  const [pinned, setPinned] = useState(chart.currentBucketIndex);
  const [shown, setShown] = useState(chart.currentBucketIndex);
  const [capKey, setCapKey] = useState(0);
  const [entered, setEntered] = useState(false);
  const [plotRef, plot] = useSize<HTMLDivElement>();
  const colsRef = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), reduce ? 0 : 1200);
    return () => window.clearTimeout(t);
  }, [reduce]);

  useEffect(() => {
    const nextIdx = Math.min(count - 1, chart.currentBucketIndex);
    setPinned(nextIdx);
    setShown(nextIdx);
  }, [dateRange, count, chart.currentBucketIndex]);

  const data = chart.viewsSeriesK;
  const prev = chart.prevViewsSeriesK;
  const top = Math.max(...data, ...prev, 1) * 1.12;
  const step =
    [0.5, 1, 2, 3, 5, 10, 15, 20, 25, 30, 40, 50, 75, 100].find(
      (st) => st * 4 >= top
    ) ?? 100;
  const max = step * 4;

  const safeShown = Math.max(0, Math.min(count - 1, shown));
  const safePinned = Math.max(0, Math.min(count - 1, pinned));

  const isFc = (i: number) => chart.hasForecast && i > chart.currentBucketIndex;
  const avg = chart.avgViewsK;
  const yr = year === 'cur' ? YEAR : YEAR - 1;
  const v = data[safeShown] ?? 0;
  const salesV = chart.salesRevenueSeriesUsd[safeShown] ?? 0;
  const ordersV = chart.ordersSeries[safeShown] ?? 0;
  const prevV = prev[safeShown] ?? 0;
  const yoy =
    dateRange === 'ytd' && year === 'prev'
      ? null
      : (v - prevV) / Math.max(0.1, prevV);

  const H = plot.h || 238;
  const barTop = (H * fillY(v, max)) / 100;
  const tipY = Math.max(-10, barTop - 114 - 14);
  const nearest = (x: number) => {
    const box = colsRef.current?.getBoundingClientRect();
    if (!box || !box.width) return safeShown;
    return Math.max(
      0,
      Math.min(count - 1, Math.floor(((x - box.left) / box.width) * count))
    );
  };

  const onKey = (i: number) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const n =
      e.key === 'ArrowRight'
        ? i + 1
        : e.key === 'ArrowLeft'
          ? i - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? count - 1
              : -1;
    if (n < 0 || n >= count) return;
    e.preventDefault();
    setPinned(n);
    setShown(n);
    btns.current[n]?.focus();
  };

  const glide = entered
    ? { duration: 0.45, ease: EXPO }
    : { duration: 0.65, ease: EXPO, delay: 1.1 };

  const formatAxis = (n: number) => {
    if (n < 0.05) return '0';
    if (n < 10 && Math.abs(n - Math.round(n)) > 0.05) return `${n.toFixed(1)}k`;
    return `${Math.round(n)}k`;
  };

  return (
    <>
      <header className="mb-3.5 flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-1">
        <h2
          data-testid="audience-chart-title"
          className="flex items-center gap-1.5 text-[15px] font-semibold"
        >
          {chart.title}{' '}
          <InfoDot
            text={`Social reach & attributed course sales for ${periodCaption}. Hover or click any bar to inspect views, sales revenue, and enrollments.`}
          />
        </h2>
        <span className="cb-faint text-[12.5px] max-sm:order-3 max-sm:w-full">
          {num(chart.totalViews)} views · ${num(chart.totalSalesUsd)} sales ({chart.subtitleSuffix})
        </span>
        <div className="ml-auto flex items-center gap-2">
          {dateRange === 'ytd' ? (
            <Segmented
              small
              label="Year"
              items={[
                { id: 'prev', label: String(YEAR - 1) },
                { id: 'cur', label: String(YEAR) },
              ]}
              value={year}
              onChange={(y) => onYearChange(y as 'cur' | 'prev')}
            />
          ) : (
            <span className="cb-faint hidden rounded-full border border-[var(--cb-line)] bg-[var(--cb-surface-2)] px-2.5 py-1 font-mono text-[11px] sm:inline-flex">
              {periodCaption}
            </span>
          )}
          {exportSlot}
        </div>
      </header>
      <div className="relative pb-7">
        <div ref={plotRef} className="relative h-[238px] max-sm:h-[210px]">
          <div
            className="absolute inset-0 flex flex-col justify-between"
            aria-hidden="true"
          >
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="relative h-0 pl-11 max-sm:pl-[38px]">
                <motion.i
                  className="block origin-left border-t border-dashed border-[var(--cb-line-2)]"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.9, ease: EXPO, delay: 0.4 + i * 0.05 }}
                />
                <span className="cb-faint absolute left-0 -top-2 w-9 text-right text-[11px] max-sm:w-8">
                  <Count
                    value={max * (1 - i / 4)}
                    format={formatAxis}
                    duration={0.6}
                  />
                </span>
              </div>
            ))}
          </div>

          <motion.div
            className="pointer-events-none absolute left-11 right-0 top-0 z-[2] h-0 border-t-[1.5px] border-dashed border-[var(--cb-c4)] max-sm:left-[38px]"
            initial={{ opacity: 0, y: H }}
            animate={{ opacity: 1, y: H * (1 - avg / max) }}
            transition={{ duration: 0.75, ease: EXPO, delay: entered ? 0.05 : 1.0 }}
            aria-hidden="true"
          >
            <span className="absolute -top-[21px] right-0 rounded-md bg-[var(--cb-sea-soft)] px-[7px] py-px text-[11px] font-semibold text-[var(--cb-sea)]">
              avg {avg.toFixed(1)}k
            </span>
          </motion.div>

          <div
            ref={colsRef}
            role="group"
            aria-label={`${chart.title}, ${periodCaption}. Use arrow keys to inspect periods.`}
            className="absolute inset-y-0 left-11 right-0 grid max-sm:left-[38px]"
            style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse') {
                const i = nearest(e.clientX);
                if (i !== safeShown) setShown(i);
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') setShown(safePinned);
            }}
            onClick={(e) => {
              const i = nearest(e.clientX);
              setPinned(i);
              setShown(i);
              setCapKey((k) => k + 1);
            }}
          >
            <motion.div
              className="pointer-events-none absolute inset-y-0 left-0 z-[1] flex justify-center"
              style={{ width: `calc(100% / ${count})` }}
              initial={{ x: '0%', opacity: 0 }}
              animate={{ x: `${safeShown * 100}%`, opacity: 1 }}
              transition={{
                x: glide,
                opacity: { duration: 0.3, delay: entered ? 0 : 1.1 },
              }}
              aria-hidden="true"
            >
              <span className="relative h-full w-[min(32px,62%)] overflow-hidden rounded-full">
                <motion.span
                  className={`cb-lens absolute inset-0 rounded-full ${isFc(safeShown) ? 'is-fc' : ''}`}
                  initial={{ y: '100%' }}
                  animate={{ y: `${fillY(v, max)}%` }}
                  transition={
                    entered
                      ? { duration: 0.5, ease: EXPO }
                      : { duration: 0.7, ease: EXPO, delay: 1.1 }
                  }
                >
                  <motion.span
                    key={capKey}
                    className="absolute left-1/2 top-[7px] -ml-[5px] h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,.3)]"
                    initial={{ scale: capKey ? 1.8 : 1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.55, ease: BACK }}
                  />
                </motion.span>
              </span>
            </motion.div>

            {chart.labels.map((m, i) => (
              <button
                key={`${dateRange}-${m}`}
                ref={(el) => {
                  btns.current[i] = el;
                }}
                type="button"
                tabIndex={i === safePinned ? 0 : -1}
                aria-label={`${m}: ${((data[i] ?? 0) * 1000).toLocaleString('en-US')} views, $${(chart.salesRevenueSeriesUsd[i] ?? 0).toLocaleString('en-US')} sales`}
                onFocus={() => setShown(i)}
                onBlur={() => setShown(safePinned)}
                onKeyDown={onKey(i)}
                className="group relative flex h-full justify-center rounded-[10px] focus-visible:outline-offset-[-2px]"
              >
                <span className="relative h-full w-[min(32px,62%)] overflow-hidden rounded-full">
                  <motion.span
                    className={`absolute inset-0 rounded-full ${isFc(i) ? 'cb-hatch-fc' : 'cb-hatch'}`}
                    initial={{ y: '100%' }}
                    animate={{ y: `${fillY(data[i] ?? 0, max)}%` }}
                    transition={{
                      duration: entered ? 0.55 : 0.95,
                      ease: EXPO,
                      delay: (entered ? 0.03 : 0.45) + i * (entered ? 0.02 : 0.035),
                    }}
                  />
                </span>
                <motion.span
                  className={`absolute -bottom-[25px] whitespace-nowrap text-[11px] transition-colors ${
                    i === safeShown ? 'font-semibold' : 'cb-faint'
                  }`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: entered ? 0.02 : 0.4 + i * 0.025 }}
                >
                  {m}
                </motion.span>
              </button>
            ))}

            <motion.div
              className="pointer-events-none absolute left-0 top-0 z-[3]"
              style={{ width: `calc(100% / ${count})` }}
              initial={{ x: '0%', y: tipY, opacity: 0, scale: 0.9 }}
              animate={{ x: `${safeShown * 100}%`, y: tipY, opacity: 1, scale: 1 }}
              transition={{
                x: glide,
                y: glide,
                opacity: { duration: 0.35, delay: entered ? 0 : 1.45 },
                scale: { duration: 0.45, ease: BACK, delay: entered ? 0 : 1.45 },
              }}
              aria-hidden="true"
            >
              <motion.div
                className="cb-tip absolute left-1/2 top-0 min-w-[176px] rounded-xl px-3 py-2.5 text-xs"
                initial={false}
                animate={{
                  x: `-${10 + (safeShown / Math.max(1, count - 1)) * 80}%`,
                }}
                transition={glide}
              >
                <p className="mb-[7px] flex items-center justify-between gap-2 font-semibold">
                  <span>
                    {chart.labels[safeShown]}{dateRange === 'ytd' ? ` ${yr}` : ''}
                  </span>
                  {isFc(safeShown) && (
                    <em className="rounded-[5px] bg-[rgba(16,185,129,.25)] px-1.5 py-px text-[11px] not-italic">
                      Forecast
                    </em>
                  )}
                </p>
                <dl className="m-0 grid gap-1">
                  <div className="flex justify-between gap-[18px]">
                    <dt className="opacity-70">Views</dt>
                    <dd className="m-0 font-semibold">
                      <Count value={v * 1000} format={num} duration={0.45} />
                    </dd>
                  </div>
                  <div className="flex justify-between gap-[18px]">
                    <dt className="opacity-70">Course Sales</dt>
                    <dd className="m-0 font-semibold">
                      <Count value={salesV} format={(n) => `$${num(n)}`} duration={0.45} />
                    </dd>
                  </div>
                  <div className="flex justify-between gap-[18px]">
                    <dt className="opacity-70">Enrollments</dt>
                    <dd className="m-0 font-semibold">
                      <Count value={ordersV} format={num} duration={0.45} />
                    </dd>
                  </div>
                  <div className="flex justify-between gap-[18px]">
                    <dt className="opacity-70">{compareLabel}</dt>
                    <dd
                      className={`m-0 font-semibold ${
                        yoy === null ? '' : yoy >= 0 ? 'is-up' : 'is-down'
                      }`}
                    >
                      {yoy === null
                        ? '—'
                        : `${yoy >= 0 ? '+' : '−'}${Math.abs(yoy * 100).toFixed(1)}%`}
                    </dd>
                  </div>
                </dl>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}

function Heatmap({
  matrix,
  animKey,
  periodCaption,
  exportSlot,
}: {
  matrix: number[][];
  animKey: string;
  periodCaption: string;
  exportSlot?: ReactNode;
}) {
  const h = matrix;
  const max = Math.max(...h.flat(), 1);
  const level = (v: number) =>
    v <= 0 ? 0 : Math.max(1, Math.ceil((v / max) * 4));
  const [hot, setHot] = useState<{ r: number; c: number; x: number; y: number } | null>(
    null
  );
  const cardRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    first.current = false;
  }, []);

  const show = (r: number, c: number, el: HTMLElement) => {
    const card = cardRef.current?.getBoundingClientRect();
    const rc = el.getBoundingClientRect();
    if (!card) return;
    setHot({
      r,
      c,
      x: rc.left - card.left + rc.width / 2,
      y: rc.top - card.top,
    });
  };

  return (
    <div ref={cardRef} className="relative">
      <header className="mb-3.5 flex min-h-8 flex-wrap items-center gap-2.5">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          Audience Peak Hours{' '}
          <InfoDot text={`Cairo · Riyadh · Dubai engagement density (${periodCaption}).`} />
        </h2>
        <div className="ml-auto flex items-center gap-2.5">
          <div
            className="cb-faint flex items-center gap-1 text-[11px]"
            aria-hidden="true"
          >
            <span className="mx-[3px]">0</span>
            {[0, 1, 2, 3, 4].map((l) => (
              <i
                key={l}
                className={`h-3.5 w-3.5 rounded ${l >= 3 ? 'max-sm:hidden' : ''}`}
                style={{ background: `var(--cb-heat-${l})` }}
              />
            ))}
            <span className="mx-[3px]">
              {max >= 1000 ? `${(max / 1000).toFixed(max >= 10000 ? 0 : 1)}k+` : max}
            </span>
          </div>
          {exportSlot}
        </div>
      </header>
      <div
        className="grid grid-cols-[98px_repeat(7,minmax(0,1fr))] items-center gap-[7px] max-md:grid-cols-[50px_repeat(7,minmax(0,1fr))] max-md:gap-[5px]"
        onPointerLeave={() => setHot(null)}
      >
        <span />
        {DAYS.map((d) => (
          <span key={d} className="cb-faint text-center text-[11px]">
            {d}
          </span>
        ))}
        {h.map((row, r) => (
          <div key={r} className="contents">
            <span className="cb-faint whitespace-nowrap text-[11px]">
              <span className="max-md:hidden">{DAYPARTS[r]}</span>
              <span className="md:hidden">{DAYPART_SHORT[r]}</span>
            </span>
            {row.map((v, c) => (
              <span
                key={c}
                className="h-8 max-md:h-[26px]"
                onPointerEnter={(e) => show(r, c, e.currentTarget)}
              >
                <motion.i
                  key={animKey}
                  className="block h-full rounded-[10px] max-md:rounded-[7px]"
                  style={{
                    background: `var(--cb-heat-${level(v)})`,
                    boxShadow:
                      hot && hot.r === r && hot.c === c
                        ? '0 0 0 2px var(--cb-surface), 0 0 0 3.5px var(--cb-primary)'
                        : undefined,
                    transition: 'background-color .35s, box-shadow .2s',
                  }}
                  initial={{ scale: 0.45, opacity: 0.2 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: 0.6,
                    ease: BACK,
                    delay: 0.15 + (r * 7 + c) * 0.015,
                  }}
                />
              </span>
            ))}
          </div>
        ))}
      </div>
      <AnimatePresence>
        {hot && (
          <motion.div
            className="cb-tip pointer-events-none absolute left-0 top-0 z-[3] grid gap-px whitespace-nowrap rounded-[10px] px-[11px] py-[7px] text-xs"
            initial={{ opacity: 0, scale: 0.94, x: hot.x, y: hot.y - 52 }}
            animate={{ opacity: 1, scale: 1, x: hot.x, y: hot.y - 52 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.22, ease: BACK }}
            style={{ translateX: '-50%' }}
            aria-hidden="true"
          >
            <b className="font-semibold">
              {num(h[hot.r]?.[hot.c] ?? 0)} interactions
            </b>
            <span className="opacity-70">
              {DAYS[hot.c]}, {DAYPARTS[hot.r]}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const GAP = 1.4;
function ChannelDonut({
  parts,
  total,
  label,
  delta,
  compareLabel = 'vs last month',
  exportSlot,
}: {
  parts: Array<{ label: string; value: number }>;
  total: number;
  label: string;
  delta: number;
  compareLabel?: string;
  exportSlot?: ReactNode;
}) {
  const [focus, setFocus] = useState(-1);
  const safeTotal = Math.max(1, total);
  let acc = 0;
  const segs = parts.map((p) => {
    const s = { start: acc, len: (p.value / safeTotal) * 100 };
    acc += s.len;
    return s;
  });
  const big = parts.reduce(
    (b, p, j) => (p.value > (parts[b]?.value ?? 0) ? j : b),
    0
  );
  const k = focus < 0 ? big : focus;
  const p = parts[k];

  return (
    <>
      <header className="mb-3.5 flex min-h-8 items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          {label}{' '}
          <InfoDot text="Distribution across connected OAuth social channels & Qeshawy Growth Lab." />
        </h2>
        {exportSlot}
      </header>
      <div className="grid grid-cols-[minmax(0,1fr)_168px] items-center gap-[18px] max-sm:grid-cols-1">
        <div className="min-w-0">
          <p className="text-[26px] font-semibold leading-[1.1] tracking-[-0.025em]">
            <Count value={total} format={num} duration={0.85} />
          </p>
          <p className="cb-faint mt-1.5 flex items-center gap-1.5 text-[12.5px]">
            {compareLabel} <Delta v={delta} />
          </p>
          <ul className="m-0 mt-3.5 grid list-none gap-0.5 p-0">
            {parts.map((part, i) => (
              <li key={part.label}>
                <button
                  type="button"
                  aria-pressed={focus === i}
                  onPointerEnter={() => setFocus(i)}
                  onPointerLeave={() => setFocus(-1)}
                  onClick={() => setFocus((f) => (f === i ? -1 : i))}
                  className={`-ml-2 flex w-full items-center gap-[9px] rounded-[9px] px-2 py-1.5 transition-[background-color,opacity] duration-200 hover:bg-[var(--cb-well)] ${
                    focus >= 0 && focus !== i ? 'opacity-40' : ''
                  }`}
                >
                  <i
                    className="h-2.5 w-2.5 flex-none rounded-[3px]"
                    style={{ background: `var(--cb-c${(i % 5) + 1})` }}
                  />
                  <span className="cb-muted flex-1 truncate text-left text-[12.5px]">
                    {part.label}
                  </span>
                  <b className="text-[12.5px] font-semibold">
                    {compactNum(part.value)}
                  </b>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-square w-[168px] max-sm:row-start-1 max-sm:w-40 max-sm:justify-self-center">
          <svg viewBox="0 0 160 160" className="block h-full w-full overflow-visible">
            <circle
              cx="80"
              cy="80"
              r="62"
              fill="none"
              stroke="var(--cb-well)"
              strokeWidth={20}
            />
            {segs.map((s, i) => (
              <motion.circle
                key={i}
                cx="80"
                cy="80"
                r="62"
                fill="none"
                strokeWidth={20}
                stroke={`var(--cb-c${(i % 5) + 1})`}
                className="cursor-pointer"
                onPointerEnter={() => setFocus(i)}
                onPointerLeave={() => setFocus(-1)}
                initial={{ pathLength: 0, rotate: -90 }}
                animate={{
                  pathLength: Math.max(0, s.len - GAP) / 100,
                  rotate: -90 + (s.start + GAP / 2) * 3.6,
                  opacity: focus < 0 || focus === i ? 1 : 0.32,
                  scale: focus === i ? 1.06 : 1,
                }}
                transition={{ duration: 0.9, ease: IN_OUT }}
                style={{ originX: '50%', originY: '50%' }}
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <b className="text-[26px] font-semibold leading-[1.1] tracking-[-0.03em]">
              <Count
                value={p ? (p.value / safeTotal) * 100 : 0}
                format={(n) => `${Math.round(n)}%`}
                duration={0.6}
              />
            </b>
            <small className="cb-faint max-w-[96px] truncate text-xs">
              {p?.label}
            </small>
          </div>
        </div>
      </div>
    </>
  );
}

/* =========================================================================
   Main Dashboard Component (Corbel Craft + Qeshawy Full CMS & OAuth)
   ========================================================================= */
export function CorbelAdminDashboard({
  onBackToSite,
  palette: paletteProp = 'qeshawy',
  theme: themeProp = 'light',
  onThemeChange,
}: CorbelAdminDashboardProps) {
  const {
    content,
    user,
    isAdmin,
    sectionUpdatedAt,
    signInAdmin,
    signOut,
    applySectionLocal,
    saveSection,
    resetSection,
    refreshContent,
  } = useSiteContent();
  const { lang, dir, isEn, toggleLang } = useLanguage();
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [uploadingDrawerThumb, setUploadingDrawerThumb] = useState(false);
  const tourAutoCheckedRef = useRef(false);

  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const tabsWrap = useRef<HTMLDivElement>(null);
  const moreTabRef = useRef<HTMLElement | null>(null);
  const sheetBtnRef = useRef<HTMLButtonElement | null>(null);

  const [theme, setTheme] = useState<CorbelTheme>(themeProp);
  const [palette, setPalette] = useState<CorbelPalette>(() => {
    const savedPreset = content.general.sitePalette?.presetId;
    if (
      savedPreset === 'qeshawy' ||
      savedPreset === 'mono' ||
      savedPreset === 'ocean' ||
      savedPreset === 'sage'
    ) {
      return savedPreset;
    }
    return paletteProp;
  });
  const [view, setView] = useState<ViewId>('dashboard');
  const [siteSubTab, setSiteSubTab] = useState<SiteSubTab>('general');
  const [scope, setScope] = useState<Scope>('all');
  const [dateRange, setDateRange] = useState<AnalyticsDateRange>('ytd');
  const [audienceYear, setAudienceYear] = useState<'cur' | 'prev'>('cur');
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [exportingChartId, setExportingChartId] =
    useState<AnalyticsChartId | null>(null);
  const [bell, setBell] = useState(false);
  const [moreMenu, setMoreMenu] = useState(false);
  const [moreSheet, setMoreSheet] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [liveCount, setLiveCount] = useState(542);
  const [saving, setSaving] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [previewGranted, setPreviewGranted] = useState(false);

  // Live Social OAuth state
  const [socialPlatforms, setSocialPlatforms] = useState<LiveSocialPlatform[]>(
    []
  );
  const [oauthRedirectUri, setOauthRedirectUri] = useState<string>('');
  const [loadingSocial, setLoadingSocial] = useState(false);
  const [connectingId, setConnectingId] = useState<string | null>(null);

  // Live YouTube Data API v3 state & Firestore baseline delta tracking
  const [ytLive, setYtLive] = useState<YouTubeLivePayload | null>(null);
  const [ytBaseline, setYtBaseline] = useState<YouTubeSnapshotRecord | null>(null);
  const [ytLoading, setYtLoading] = useState(false);
  const [ytAutoRefresh, setYtAutoRefresh] = useState(false);
  const [ytChannelHandle, setYtChannelHandle] = useState('@qeshawy');
  const ytBaselineLoadedRef = useRef(false);

  // Live Firestore CRM Leads & Orders state (only subscribed when isAdmin is true)
  const [crmOrders, setCrmOrders] = useState<OrderLeadRecord[]>([]);
  const [crmConsults, setCrmConsults] = useState<ConsultLeadRecord[]>([]);
  const [crmLoading, setCrmLoading] = useState(false);
  const [crmRefreshing, setCrmRefreshing] = useState(false);
  const [crmError, setCrmError] = useState<string | null>(null);

  // CMS local drafts synchronized with Firestore content
  const [generalDraft, setGeneralDraft] = useState<GeneralSectionData>(
    content.general
  );
  const [mediaDraft, setMediaDraft] = useState<MediaSectionData>(content.media);
  const [programsDraft, setProgramsDraft] = useState<ProgramItem[]>(
    content.courses.programs
  );
  const [playbooksDraft, setPlaybooksDraft] = useState<HeroPlaybookCard[]>(
    content.courses.playbooks
  );
  const [paidCoursesDraft, setPaidCoursesDraft] = useState<PaidCourseItem[]>(
    content.courses.paidCourses
  );
  const [videosDraft, setVideosDraft] = useState(content.videos);
  const [uploadingMediaField, setUploadingMediaField] = useState<string | null>(
    null
  );
  const [socialDraft, setSocialDraft] = useState<SocialLinkItem[]>(
    content.social.links
  );
  const [caseStudiesDraft, setCaseStudiesDraft] = useState<CaseStudyItem[]>(
    content.proof.caseStudies
  );
  const [testimonialsDraft, setTestimonialsDraft] = useState<TestimonialItem[]>(
    content.proof.testimonials
  );
  const [faqsDraft, setFaqsDraft] = useState<FaqItem[]>(content.proof.faqs);

  // Course & Video Sheet editors
  const [editingProgramIdx, setEditingProgramIdx] = useState<number | null>(null);
  const [editingPlaybookIdx, setEditingPlaybookIdx] = useState<number | null>(
    null
  );
  const [editingLessonIdx, setEditingLessonIdx] = useState<number | null>(null);
  const [courseSearch, setCourseSearch] = useState('');

  useEffect(() => {
    setGeneralDraft(content.general);
    setMediaDraft(content.media);
    setProgramsDraft(content.courses.programs);
    setPlaybooksDraft(content.courses.playbooks);
    setPaidCoursesDraft(content.courses.paidCourses);
    setVideosDraft(content.videos);
    setSocialDraft(content.social.links);
    setCaseStudiesDraft(content.proof.caseStudies);
    setTestimonialsDraft(content.proof.testimonials);
    setFaqsDraft(content.proof.faqs);
  }, [content]);

  const wideTabs = useMedia('(min-width: 1620px)');
  useEffect(() => {
    if (wideTabs) setMoreMenu(false);
  }, [wideTabs]);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(
      () => setToasts((prev) => prev.filter((x) => x.id !== id)),
      3200
    );
  }, []);

  const [liveTickDelta, setLiveTickDelta] = useState(0);
  const liveCounterConfig = useMemo(
    () =>
      sanitizeLiveCounterConfig(
        generalDraft.liveCounterConfig ?? DEFAULT_LIVE_COUNTER_CONFIG
      ),
    [generalDraft.liveCounterConfig]
  );

  // Sync live counter ticking strictly with Admin Live Counter mode ('live' | 'paused' | 'manual')
  useEffect(() => {
    if (liveCounterConfig.mode !== 'live') {
      setLiveTickDelta(0);
      setLiveCount(liveCounterConfig.baseLiveStudents);
      return;
    }

    setLiveCount(Math.max(0, liveCounterConfig.baseLiveStudents + liveTickDelta));
    const t = window.setInterval(() => {
      const dir: 1 | -1 = Math.random() > 0.45 ? 1 : -1;
      setLiveTickDelta((prev) => {
        const nextDelta = stepLiveStudentTick(prev, dir);
        setLiveCount(Math.max(0, liveCounterConfig.baseLiveStudents + nextDelta));
        return nextDelta;
      });
    }, liveCounterConfig.tickIntervalMs);
    return () => window.clearInterval(t);
  }, [
    liveCounterConfig.mode,
    liveCounterConfig.baseLiveStudents,
    liveCounterConfig.tickIntervalMs,
  ]);

  // Live Firestore CRM sync for verified administrators
  useEffect(() => {
    if (!isAdmin) {
      setCrmOrders([]);
      setCrmConsults([]);
      setCrmError(null);
      setCrmLoading(false);
      return;
    }

    setCrmLoading(true);
    setCrmError(null);
    let ordersReady = false;
    let consultsReady = false;
    const markReady = () => {
      if (ordersReady && consultsReady) setCrmLoading(false);
    };

    const unsubOrders = subscribeOrderLeads(
      (items) => {
        setCrmOrders(items);
        ordersReady = true;
        markReady();
      },
      (msg) => {
        setCrmError(msg);
        ordersReady = true;
        markReady();
      }
    );

    const unsubConsults = subscribeConsultLeads(
      (items) => {
        setCrmConsults(items);
        consultsReady = true;
        markReady();
      },
      (msg) => {
        setCrmError(msg);
        consultsReady = true;
        markReady();
      }
    );

    return () => {
      unsubOrders();
      unsubConsults();
    };
  }, [isAdmin]);

  const handleRefreshCrm = useCallback(async () => {
    if (!isAdmin) return;
    setCrmRefreshing(true);
    setCrmError(null);
    try {
      const snapshot = await fetchCrmSnapshotFromFirestore();
      setCrmOrders(snapshot.orders);
      setCrmConsults(snapshot.consults);
      toast(
        `Synced ${snapshot.orders.length} order(s) & ${snapshot.consults.length} consult lead(s) from Firestore`
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to refresh CRM data from Firestore.';
      setCrmError(msg);
      toast(msg);
    } finally {
      setCrmRefreshing(false);
    }
  }, [isAdmin, toast]);

  // Fetch OAuth social status & live analytics
  const loadSocialAnalytics = useCallback(
    async (saveSnapshots = false) => {
      setLoadingSocial(true);
      try {
        const res = await fetch('/api/social/analytics', {
          credentials: 'include',
        });
        if (!res.ok) throw new Error('Failed to load social analytics');
        const json = (await res.json()) as {
          redirectUri: string;
          platforms: LiveSocialPlatform[];
        };
        setOauthRedirectUri(json.redirectUri || '');
        setSocialPlatforms(json.platforms || []);

        if (saveSnapshots && auth.currentUser && isAdmin) {
          for (const plat of json.platforms || []) {
            if (plat.connected && !plat.error) {
              try {
                const source =
                  plat.platformId === 'youtube' && ytLive?.source
                    ? ytLive.source
                    : 'oauth_live';
                await setDoc(doc(db, 'socialSnapshots', plat.platformId), {
                  platformId: plat.platformId,
                  accountName: (plat.accountName || plat.displayName).slice(0, 160),
                  handle: (plat.handle || '').slice(0, 120),
                  followers: Math.max(0, Math.round(Number(plat.followers) || 0)),
                  views: Math.max(0, Math.round(Number(plat.views) || 0)),
                  postsCount: Math.max(0, Math.round(Number(plat.postsCount) || 0)),
                  engagementRate: Math.max(0, Math.min(100, Number(plat.engagementRate) || 0)),
                  source,
                  updatedAt: serverTimestamp(),
                  updatedBy: auth.currentUser.uid,
                });
              } catch {
                // Non-fatal snapshot cache error
              }
            }
          }
        }
      } catch (err) {
        console.warn('Social status load:', err);
      } finally {
        setLoadingSocial(false);
      }
    },
    [isAdmin, ytLive?.source]
  );

  // Real-time YouTube Data API v3 fetch + Firestore baseline snapshot deltas
  const loadYouTubeLive = useCallback(
    async (saveSnapshot = false, handleOverride?: string) => {
      setYtLoading(true);
      try {
        let currentBaseline = ytBaseline;
        if (isAdmin && auth.currentUser && !ytBaselineLoadedRef.current) {
          ytBaselineLoadedRef.current = true;
          try {
            currentBaseline = await readYouTubeSnapshotFromFirestore();
            setYtBaseline(currentBaseline);
          } catch {
            // Non-fatal if snapshot does not exist yet
          }
        }

        const target = (handleOverride ?? ytChannelHandle).trim() || '@qeshawy';
        const analyticsDays = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
        const data = await fetchYouTubeLiveStats(target, 8, analyticsDays);
        setYtLive(data);
        if (data.connected && data.handle && !handleOverride) {
          setYtChannelHandle(data.handle);
        }

        if (
          data.connected &&
          isAdmin &&
          auth.currentUser &&
          (saveSnapshot || !currentBaseline)
        ) {
          try {
            await saveYouTubeSnapshotToFirestore(data);
            if (!currentBaseline) {
              setYtBaseline({
                platformId: 'youtube',
                accountName: data.channelTitle || 'YouTube Channel',
                handle: data.handle,
                followers: data.subscribers,
                views: data.views,
                postsCount: data.videosCount,
                engagementRate: data.engagementRate,
                source: data.source || 'api_key_live',
                updatedAtMs: Date.now(),
                updatedBy: auth.currentUser.uid,
              });
            }
          } catch {
            // Logged via handleFirestoreError
          }
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Failed to load live YouTube metrics.';
        setYtLive((prev) => ({
          configured: prev?.configured ?? false,
          connected: false,
          source: null,
          authMode: prev?.authMode ?? 'none',
          missingVars: prev?.missingVars ?? ['YOUTUBE_API_KEY'],
          handle: (handleOverride ?? ytChannelHandle).trim() || '@qeshawy',
          subscribers: 0,
          views: 0,
          videosCount: 0,
          engagementRate: 0,
          avgViewsPerVideo: 0,
          recentVideos: [],
          syncedAt: new Date().toISOString(),
          error: msg,
        }));
      } finally {
        setYtLoading(false);
      }
    },
    [dateRange, isAdmin, ytBaseline, ytChannelHandle]
  );

  useEffect(() => {
    void loadSocialAnalytics(false);
    void loadYouTubeLive(false);
  }, [loadSocialAnalytics, loadYouTubeLive]);

  useEffect(() => {
    if (!ytAutoRefresh || !ytLive?.connected) return;
    const id = window.setInterval(() => {
      void loadYouTubeLive(false);
    }, 60_000);
    return () => window.clearInterval(id);
  }, [ytAutoRefresh, ytLive?.connected, loadYouTubeLive]);

  const ytDeltas = useMemo(
    () =>
      computeYouTubeSnapshotDeltas(
        ytLive ?? { connected: false, subscribers: 0, views: 0, videosCount: 0 },
        ytBaseline
      ),
    [ytLive, ytBaseline]
  );

  // Listen for OAuth popup postMessage callback
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as
        | { type?: string; provider?: string; error?: string }
        | undefined;
      if (!data?.type) return;
      if (data.type === 'OAUTH_AUTH_SUCCESS') {
        setConnectingId(null);
        toast(`Connected ${data.provider ?? 'social account'} — syncing live analytics!`);
        void loadSocialAnalytics(true);
      } else if (data.type === 'OAUTH_AUTH_ERROR') {
        setConnectingId(null);
        toast(`OAuth connection failed: ${data.error || 'Please try again'}`);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [loadSocialAnalytics, toast]);

  const handleConnectSocial = async (
    platformId: LiveSocialPlatform['platformId']
  ) => {
    setConnectingId(platformId);
    try {
      const resp = await fetch(
        `/api/social/auth-url?provider=${encodeURIComponent(platformId)}`,
        { credentials: 'include' }
      );
      const json = (await resp.json()) as {
        url?: string;
        error?: string;
        missingVars?: string[];
      };
      if (!resp.ok || !json.url) {
        setConnectingId(null);
        toast(
          json.error ||
            `Configure OAuth credentials (${json.missingVars?.join(', ') ?? ''}) in Secrets first.`
        );
        return;
      }
      const popup = window.open(
        json.url,
        `qeshawy_oauth_${platformId}`,
        'width=600,height=720'
      );
      if (!popup) {
        setConnectingId(null);
        toast('Popup was blocked by the browser. Please allow popups for OAuth login.');
      }
    } catch {
      setConnectingId(null);
      toast('Could not start OAuth login. Check server connection.');
    }
  };

  const handleDisconnectSocial = async (
    platformId: LiveSocialPlatform['platformId']
  ) => {
    try {
      const resp = await fetch('/api/social/disconnect', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: platformId }),
      });
      if (!resp.ok) throw new Error('Disconnect failed');
      toast(`Disconnected ${platformId} account.`);
      void loadSocialAnalytics(false);
    } catch {
      toast('Could not disconnect account.');
    }
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      const ok = await signInAdmin();
      if (ok) {
        toast('Signed in as Qeshawy Admin — Firestore CMS publishing unlocked!');
      } else {
        toast('Signed in, but this Google email is not authorized as an Admin.');
      }
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const persistSection = async <K extends SiteSectionId>(
    sectionId: K,
    payload: (typeof content)[K],
    successLabel: string
  ) => {
    if (!isAdmin) {
      applySectionLocal(sectionId, payload);
      toast(`${successLabel} applied live on the website! Sign in with Google Admin to sync globally.`);
      return;
    }
    setSaving(true);
    try {
      await saveSection(sectionId, payload);
      toast(`${successLabel} saved live to qeshawy.com!`);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Could not save section to Firestore.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDraftPaletteChange = (nextPalette: WebsitePaletteConfig) => {
    const normalized = normalizeWebsitePalette(nextPalette);
    setGeneralDraft((prev) => ({
      ...prev,
      sitePalette: normalized,
    }));
    applyWebsitePaletteToDocument(normalized);
  };

  const applyWebsitePaletteLive = async (
    nextPalette: WebsitePaletteConfig,
    label: string
  ) => {
    const normalized = normalizeWebsitePalette(nextPalette);
    if (
      normalized.presetId === 'qeshawy' ||
      normalized.presetId === 'mono' ||
      normalized.presetId === 'ocean' ||
      normalized.presetId === 'sage'
    ) {
      setPalette(normalized.presetId);
    } else {
      setPalette('qeshawy');
    }
    const nextGeneral: GeneralSectionData = {
      ...generalDraft,
      sitePalette: normalized,
    };
    setGeneralDraft(nextGeneral);
    applyWebsitePaletteToDocument(normalized);
    applySectionLocal('general', nextGeneral);
    if (isAdmin) {
      try {
        await saveSection('general', nextGeneral);
        toast(`Website & Dashboard colors published (${label})!`);
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Could not sync palette to Firestore.');
      }
    } else {
      toast(`Website & Dashboard colors applied live (${label})!`);
    }
  };

  const handleUpdateLiveCounterConfig = async (
    nextConfig: LiveCounterConfig,
    persistToCloud: boolean
  ) => {
    const sanitized = sanitizeLiveCounterConfig(nextConfig);
    const nextGeneral: GeneralSectionData = {
      ...generalDraft,
      liveCounterConfig: sanitized,
    };
    setGeneralDraft(nextGeneral);
    setLiveCount(sanitized.baseLiveStudents);
    applySectionLocal('general', nextGeneral);

    if (persistToCloud) {
      if (isAdmin) {
        setSaving(true);
        try {
          await saveSection('general', nextGeneral);
          toast('Live counter settings published globally to qeshawy.com!');
        } catch (err) {
          toast(
            err instanceof Error
              ? err.message
              : 'Could not save live counter settings to Firestore.'
          );
        } finally {
          setSaving(false);
        }
      } else {
        toast('Live counter updated locally on the website! Sign in as Admin to sync to Firestore.');
      }
    }
  };

  const handleStudioPublishNewCourse = async (
    newProgram: ProgramItem,
    newPaidCourse: PaidCourseItem | null,
    persistToCloud: boolean
  ) => {
    const nextPrograms = [...programsDraft, newProgram];
    const nextPaidCourses = newPaidCourse
      ? [...paidCoursesDraft, newPaidCourse]
      : paidCoursesDraft;
    setProgramsDraft(nextPrograms);
    setPaidCoursesDraft(nextPaidCourses);
    const nextCoursesPayload = {
      programs: nextPrograms,
      playbooks: playbooksDraft,
      paidCourses: nextPaidCourses,
    };
    applySectionLocal('courses', nextCoursesPayload);
    if (persistToCloud && isAdmin) {
      setSaving(true);
      try {
        await saveSection('courses', nextCoursesPayload);
        toast(`Published "${newProgram.title}" live to the Courses page (/)!`);
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Could not publish course to Firestore.');
      } finally {
        setSaving(false);
      }
    } else {
      toast(`Added "${newProgram.title}" live to the Courses page (/)!`);
    }
  };

  const handleStudioSaveGeneral = async (
    patch: Partial<
      Pick<GeneralSectionData, 'typography' | 'customSections' | 'copyOverrides'>
    >,
    persistToCloud: boolean
  ) => {
    const nextGeneral: GeneralSectionData = {
      ...generalDraft,
      ...patch,
    };
    setGeneralDraft(nextGeneral);
    applySectionLocal('general', nextGeneral);
    if (persistToCloud && isAdmin) {
      setSaving(true);
      try {
        await saveSection('general', nextGeneral);
        toast('Site Studio updates published live across the website!');
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Could not publish Site Studio changes.');
      } finally {
        setSaving(false);
      }
    } else if (persistToCloud) {
      toast('Site Studio updates applied live locally! Sign in as Admin to sync to Firestore.');
    }
  };

  const handleStudioSaveMedia = async (
    patch: Partial<MediaSectionData>,
    persistToCloud: boolean
  ) => {
    const nextMedia: MediaSectionData = {
      ...mediaDraft,
      ...patch,
    };
    setMediaDraft(nextMedia);
    applySectionLocal('media', nextMedia);
    if (persistToCloud && isAdmin) {
      setSaving(true);
      try {
        await saveSection('media', nextMedia);
        toast('Site images & covers published live!');
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Could not publish media updates.');
      } finally {
        setSaving(false);
      }
    } else if (persistToCloud) {
      toast('Site images applied live locally! Sign in as Admin to sync to Firestore.');
    }
  };

  const handleStudioUpdatePaidCourseThumbnail = async (
    courseId: string,
    thumbnailUrl: string,
    persistToCloud: boolean
  ) => {
    const nextPaidCourses = paidCoursesDraft.map((c) =>
      c.id === courseId ? { ...c, thumbnail: thumbnailUrl } : c
    );
    setPaidCoursesDraft(nextPaidCourses);
    const nextCourses = {
      programs: programsDraft,
      playbooks: playbooksDraft,
      paidCourses: nextPaidCourses,
    };
    applySectionLocal('courses', nextCourses);
    if (persistToCloud && isAdmin) {
      setSaving(true);
      try {
        await saveSection('courses', nextCourses);
        toast('Course cover image published live!');
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Could not publish course cover.');
      } finally {
        setSaving(false);
      }
    } else if (persistToCloud) {
      toast('Course cover updated locally!');
    }
  };

  const handleExportEnrollmentsCsv = useCallback(() => {
    const result = downloadEnrollmentStatsCsv(
      {
        content,
        orders: crmOrders,
        studentState: loadStudentPortalState(),
        lang,
      },
      lang
    );
    toast(
      isEn
        ? `Exported ${result.filename} (${result.rowCount} rows)`
        : `تم تصدير تقرير إحصائيات الطلاب (${result.rowCount} صف)`
    );
  }, [content, crmOrders, lang, isEn, toast]);

  const adminTourIdentity = user?.email || 'preview-admin';

  useEffect(() => {
    if (!isAdmin && !previewGranted) return;
    if (tourAutoCheckedRef.current) return;
    tourAutoCheckedRef.current = true;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    if (shouldAutoStartAdminTour({ adminIdentity: adminTourIdentity, search })) {
      setTourStep(0);
      setTourOpen(true);
    }
  }, [isAdmin, previewGranted, adminTourIdentity]);

  const handleCompleteOrSkipTour = useCallback(() => {
    markAdminTourCompleted(adminTourIdentity);
    setTourOpen(false);
  }, [adminTourIdentity]);

  const handleReplayTour = useCallback(() => {
    setTourStep(0);
    setTourOpen(true);
  }, []);

  const handleUploadImageAsset = async (
    field: 'heroStudio' | 'editorialBanner' | 'ytAttribution' | 'ytCpmCpa' | 'ytMarketingPlan',
    file: File
  ) => {
    setUploadingMediaField(field);
    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: { 'Content-Type': file.type || 'image/png' },
        body: file,
      });
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !json.url) {
        throw new Error(json.error || 'Image upload failed');
      }
      setMediaDraft((prev) => ({ ...prev, [field]: json.url! }));
      toast('Image uploaded! Click "Publish Media" to apply live on the website.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingMediaField(null);
    }
  };

  const go = useCallback(
    (v: ViewId) => {
      setView(v);
      setBell(false);
      setMoreMenu(false);
      mainRef.current?.scrollTo({ top: 0 });
    },
    []
  );

  // Corbel view-transition circular theme wipe
  const setThemeTo = (next: CorbelTheme, btn?: HTMLElement | null) => {
    if (next === theme) return;
    const flip = () => {
      if (rootRef.current) rootRef.current.dataset.theme = next;
      setTheme(next);
      onThemeChange?.(next);
    };
    const docObj = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (!docObj.startViewTransition || reduce || !btn) {
      flip();
      return;
    }
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const end = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    docObj
      .startViewTransition(flip)
      .ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${end}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 600,
            easing: 'cubic-bezier(.65,0,.35,1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {});
  };

  // Compute live blended metrics for Analytics view (merges dedicated YouTube live API payload)
  const connectedPlatforms = useMemo(() => {
    const base = socialPlatforms.filter((p) => p.connected && !p.error);
    if (!ytLive?.connected) return base;
    const ytItem: LiveSocialPlatform = {
      platformId: 'youtube',
      displayName: 'YouTube',
      arabicLabel: 'يوتيوب (YouTube Studio)',
      connected: true,
      configured: true,
      missingVars: [],
      developerPortalUrl: 'https://console.cloud.google.com/apis/credentials',
      accountName: ytLive.channelTitle || 'YouTube Channel',
      handle: ytLive.handle,
      avatarUrl: ytLive.avatarUrl,
      followers: ytLive.subscribers,
      views: ytLive.views,
      postsCount: ytLive.videosCount,
      engagementRate: ytLive.engagementRate,
      syncedAt: ytLive.syncedAt,
      recentPosts: ytLive.recentVideos.map((v) => ({
        title: v.title,
        views: v.views,
        likes: v.likes,
        publishedAt: v.publishedAt,
      })),
    };
    const withoutYt = base.filter((p) => p.platformId !== 'youtube');
    return [ytItem, ...withoutYt];
  }, [socialPlatforms, ytLive]);
  const liveFollowers = connectedPlatforms.reduce(
    (sum, p) => sum + (p.followers || 0),
    0
  );
  const liveViews = connectedPlatforms.reduce(
    (sum, p) => sum + (p.views || 0),
    0
  );
  const livePosts = connectedPlatforms.reduce(
    (sum, p) => sum + (p.postsCount || 0),
    0
  );
  const avgEngagement =
    connectedPlatforms.length > 0
      ? connectedPlatforms.reduce((s, p) => s + (p.engagementRate || 0), 0) /
        connectedPlatforms.length
      : 4.8;

  const totalFollowersMetric =
    liveFollowers > 0 ? liveFollowers : scope === 'video' ? 283 : scope === 'social' ? 14820 : 15103;
  const totalViewsMetric =
    liveViews > 0 ? liveViews : scope === 'video' ? 54800 : scope === 'social' ? 38400 : 93200;
  const totalAssetsMetric =
    livePosts > 0
      ? livePosts
      : content.videos.lessons.length + 105 + content.courses.programs.length;
  const growthScore = Math.min(
    98,
    78 + connectedPlatforms.length * 4 + (isAdmin ? 4 : 0)
  );

  const donutParts = useMemo(() => {
    if (connectedPlatforms.length > 0) {
      return connectedPlatforms.map((p) => ({
        label: p.displayName,
        value: Math.max(1, p.followers || p.views || 100),
      }));
    }
    return [
      { label: 'YouTube (@qeshawy)', value: 50400 },
      { label: 'LinkedIn Executive', value: 24600 },
      { label: 'Instagram & TikTok', value: 18200 },
    ];
  }, [connectedPlatforms]);

  const donutTotal = donutParts.reduce((s, p) => s + p.value, 0);

  const curTab: ViewId | null = TABS.includes(view) ? view : null;
  const shownTabs = wideTabs ? TABS : TABS.slice(0, TABS_NARROW);
  const overTabs = wideTabs ? [] : TABS.slice(TABS_NARROW);
  const curInMore = curTab !== null && overTabs.includes(curTab);
  const tabValue: ViewId | 'more' | null = curInMore ? 'more' : curTab;
  const tabItems: PillItem<ViewId | 'more'>[] = [
    ...shownTabs.map((id) => ({
      id,
      label: PAGES[id].label,
      count:
        id === 'courses'
          ? programsDraft.length
          : id === 'social'
            ? connectedPlatforms.length || undefined
            : undefined,
    })),
    ...(overTabs.length
      ? [
          {
            id: 'more' as const,
            label: 'More',
            current: false,
            trail: (
              <ChevronDown
                size={14}
                strokeWidth={2.4}
                aria-hidden="true"
                className={`-ml-0.5 transition-transform ${moreMenu ? 'rotate-180' : ''}`}
              />
            ),
            attrs: {
              'aria-expanded': moreMenu,
            },
          },
        ]
      : []),
  ];

  const copyCallbackUri = async () => {
    const uri =
      oauthRedirectUri || `${window.location.origin}/auth/callback`;
    try {
      await navigator.clipboard.writeText(uri);
      toast('Copied OAuth Redirect URI to clipboard!');
    } catch {
      toast(uri);
    }
  };

  const exportAnalyticsCsv = () => {
    const rows = [
      ['Qeshawy Growth Lab — Social & CMS Analytics Export'],
      ['Exported At', new Date().toISOString()],
      [],
      ['Platform', 'Connected', 'Account', 'Followers', 'Views', 'Posts', 'Engagement %'],
      ...socialPlatforms.map((p) => [
        p.displayName,
        p.connected ? 'Yes' : 'No',
        p.accountName || '-',
        String(p.followers),
        String(p.views),
        String(p.postsCount),
        String(p.engagementRate),
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    try {
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `qeshawy-analytics-${YEAR}.csv`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Ignore in sandboxed iframe
    }
    toast(`Exported qeshawy-analytics-${YEAR}.csv`);
  };

  const filteredPrograms = programsDraft.filter(
    (p) =>
      !courseSearch.trim() ||
      `${p.title} ${p.englishTitle} ${p.categoryLabel}`
        .toLowerCase()
        .includes(courseSearch.trim().toLowerCase())
  );

  const editingProgram =
    editingProgramIdx !== null ? programsDraft[editingProgramIdx] ?? null : null;
  const editingPlaybook =
    editingPlaybookIdx !== null
      ? playbooksDraft[editingPlaybookIdx] ?? null
      : null;
  const editingLesson =
    editingLessonIdx !== null
      ? videosDraft.lessons[editingLessonIdx] ?? null
      : null;

  const ownerDisplay = user?.displayName || 'Eng. Ahmed Qeshawy';

  const connectedChannelParts = useMemo(
    () =>
      connectedPlatforms.map((p) => ({
        label: p.displayName,
        value: Math.max(1, p.followers || p.views || 100),
      })),
    [connectedPlatforms]
  );

  const filteredAnalytics = useMemo(
    () =>
      computeFilteredAnalytics({
        scope,
        dateRange,
        yearMode: audienceYear,
        currentYear: YEAR,
        currentMonthIndex: MONTH,
        isAdmin,
        liveFollowers,
        liveViews,
        livePosts,
        liveAvgEngagement: connectedPlatforms.length > 0 ? avgEngagement : 0,
        connectedAccountsCount: connectedPlatforms.length,
        fallbackAssetsCount:
          content.videos.lessons.length + 105 + content.courses.programs.length,
        connectedChannelParts,
      }),
    [
      scope,
      dateRange,
      audienceYear,
      isAdmin,
      liveFollowers,
      liveViews,
      livePosts,
      connectedPlatforms.length,
      avgEngagement,
      content.videos.lessons.length,
      content.courses.programs.length,
      connectedChannelParts,
    ]
  );

  const liveAnalyticsSnapshot = useMemo<AnalyticsReportSnapshot>(() => {
    const scopeMeta = SCOPES.find((s) => s.id === scope);
    return {
      reportTitle: 'Qeshawy Growth & Social Analytics Report',
      generatedAtIso: new Date().toISOString(),
      ownerName: ownerDisplay,
      scope,
      scopeLabel: scopeMeta?.label || 'All Channels',
      dateRange,
      dateRangeLabel: filteredAnalytics.meta.label,
      periodCaption: filteredAnalytics.meta.periodCaption,
      chartTitle: filteredAnalytics.chart.title,
      hasForecast: filteredAnalytics.chart.hasForecast,
      year: audienceYear === 'cur' ? YEAR : YEAR - 1,
      isCurrentYear: audienceYear === 'cur',
      currentMonthIndex: filteredAnalytics.chart.currentBucketIndex,
      activeLearners: 542,
      connectedAccountsCount: connectedPlatforms.length,
      growthScore: filteredAnalytics.growthScore,
      growthScoreDelta: filteredAnalytics.growthScoreDelta,
      kpis: {
        totalFollowers: filteredAnalytics.kpis.followers,
        totalViews: filteredAnalytics.kpis.views,
        publishedAssets: filteredAnalytics.kpis.publishedAssets,
        engagementRatePct: filteredAnalytics.kpis.engagementRatePct,
        salesRevenueUsd: filteredAnalytics.kpis.salesRevenueUsd,
        salesOrders: filteredAnalytics.kpis.salesOrders,
      },
      months: filteredAnalytics.chart.labels,
      monthlySeriesK: filteredAnalytics.chart.viewsSeriesK,
      prevMonthlySeriesK: filteredAnalytics.chart.prevViewsSeriesK,
      days: DAYS,
      dayparts: DAYPARTS,
      heatmapMatrix: filteredAnalytics.heatmapMatrix,
      channelParts: filteredAnalytics.channelParts,
      channelTotal: filteredAnalytics.channelTotal,
      channelDelta: filteredAnalytics.channelDelta,
      platforms: socialPlatforms.map((p) => ({
        platformId: p.platformId,
        displayName: p.displayName,
        connected: p.connected,
        accountName: p.accountName,
        followers: p.followers,
        views: p.views,
        postsCount: p.postsCount,
        engagementRate: p.engagementRate,
      })),
    };
  }, [
    scope,
    dateRange,
    audienceYear,
    filteredAnalytics,
    connectedPlatforms.length,
    socialPlatforms,
    ownerDisplay,
  ]);

  const handleExportChart = useCallback(
    async (chartId: AnalyticsChartId, format: AnalyticsExportFormat) => {
      setExportingChartId(chartId);
      try {
        const filename = await exportDashboardChart(
          chartId,
          format,
          liveAnalyticsSnapshot,
          theme
        );
        toast(`Exported ${filename}`);
      } catch (err) {
        console.error('Chart export failed:', err);
        toast('Could not export chart. Please try again.');
      } finally {
        setExportingChartId(null);
      }
    },
    [liveAnalyticsSnapshot, theme, toast]
  );

  const dashboardAccentCssVars = useMemo(
    () => buildAdminDashboardCssVars(generalDraft.sitePalette, theme),
    [generalDraft.sitePalette, theme]
  );

  if (!isAdmin && !previewGranted) {
    return (
      <AdminSmokeyLogin
        onBackToSite={onBackToSite}
        onEnterPreview={() => setPreviewGranted(true)}
      />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        dir={dir}
        data-theme={theme}
        data-palette={palette}
        style={dashboardAccentCssVars as CSSProperties}
        className="cb relative isolate min-h-[100dvh] w-full min-w-0 overflow-x-clip lg:h-[100dvh] lg:overflow-hidden"
      >
        <style>{STYLE}</style>
        <div
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden lg:absolute"
          aria-hidden="true"
        >
          <LiquidMetal
            variant={theme === 'dark' ? 'qeshawy' : 'qeshawy-light'}
            speed={0.55}
            distortion={0.85}
            pointerInfluence={true}
            className="h-full w-full !rounded-none"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                theme === 'dark'
                  ? 'rgba(9, 15, 29, 0.36)'
                  : 'rgba(248, 250, 252, 0.30)',
            }}
          />
        </div>

        <div className="relative mx-auto flex w-full max-w-[100rem] flex-col lg:h-full">
          {/* FLOATING DARK CORBEL DOCK (Left rail on desktop, bottom bar on mobile) */}
          <div className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex justify-center lg:absolute lg:inset-x-auto lg:bottom-0 lg:left-5 lg:top-0 lg:items-center">
            <motion.nav
              aria-label="Admin workspace tools"
              className="relative flex gap-1 rounded-full bg-[var(--cb-dock)] p-1.5 text-[var(--cb-on-dock)] shadow-[0_20px_40px_-18px_rgba(15,23,42,.55)] lg:flex-col lg:p-2 [.cb[data-theme=dark]_&]:shadow-[inset_0_0_0_1px_var(--cb-line),0_20px_40px_-18px_rgba(0,0,0,.6)] [.cb[data-theme=dark]_&]:backdrop-blur-[18px]"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: EXPO, delay: 0.08 }}
            >
              <button
                type="button"
                onClick={() => go('dashboard')}
                aria-current={view === 'dashboard' ? 'page' : undefined}
                aria-label="Analytics"
                className="cb-dock-btn lg:hidden"
              >
                <LayoutDashboard size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go('diploma')}
                aria-current={view === 'diploma' ? 'page' : undefined}
                aria-label="Smart Marketer Diploma"
                className="cb-dock-btn relative"
                data-testid="dock-diploma-btn"
              >
                <GraduationCap size={18} aria-hidden="true" />
                <span className="cb-tipr">Smart Marketer Diploma</span>
              </button>
              <button
                type="button"
                onClick={() => go('studio')}
                aria-current={view === 'studio' ? 'page' : undefined}
                aria-label="Full Site Studio (Courses, Sections, Fonts & Text)"
                className="cb-dock-btn relative"
                data-testid="dock-studio-btn"
              >
                <Wand2 size={18} aria-hidden="true" />
                <span className="cb-tipr">Site Studio · تحكم كامل</span>
              </button>
              <button
                type="button"
                onClick={() => go('marketing')}
                aria-current={view === 'marketing' ? 'page' : undefined}
                aria-label="Marketing & Affiliates"
                className="cb-dock-btn relative"
                data-testid="dock-marketing-btn"
              >
                <Megaphone size={18} aria-hidden="true" />
                <span className="cb-tipr">Marketing &amp; Affiliates</span>
              </button>
              <button
                type="button"
                onClick={() => go('crm')}
                aria-current={view === 'crm' ? 'page' : undefined}
                aria-label="Leads & Orders CRM"
                className="cb-dock-btn relative"
              >
                <Inbox size={18} aria-hidden="true" />
                <span className="cb-tipr">Leads &amp; Orders CRM</span>
                {crmOrders.filter((o) => o.status === 'new').length +
                  crmConsults.filter((c) => c.status === 'new').length >
                  0 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[var(--cb-dock)]"
                  />
                )}
              </button>
              <button
                type="button"
                onClick={() => go('courses')}
                aria-current={view === 'courses' ? 'page' : undefined}
                aria-label="Courses CMS"
                className="cb-dock-btn lg:hidden"
              >
                <BookOpen size={18} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => go('pricing')}
                aria-current={view === 'pricing' ? 'page' : undefined}
                aria-label="الأسعار والباقات (Pricing & Plans)"
                data-testid="dock-pricing-btn"
                className="cb-dock-btn relative"
              >
                <CreditCard size={18} aria-hidden="true" />
                <span className="cb-tipr">الأسعار والباقات</span>
              </button>

              <button
                type="button"
                onClick={onBackToSite}
                aria-label={isEn ? 'Return to Live Website' : 'العودة للموقع الرئيسي'}
                className="cb-dock-btn"
              >
                <Globe size={18} aria-hidden="true" />
                <span className="cb-tipr">{isEn ? 'Live Website' : 'الموقع الرئيسي'}</span>
              </button>

              <button
                type="button"
                onClick={() => go('social')}
                aria-current={view === 'social' ? 'page' : undefined}
                aria-label="Social & OAuth"
                className="cb-dock-btn max-lg:hidden"
              >
                <Share2 size={18} aria-hidden="true" />
                <span className="cb-tipr">Social & OAuth</span>
              </button>

              <button
                type="button"
                data-testid="dock-colors-btn"
                onClick={() => go('colors')}
                aria-current={view === 'colors' ? 'page' : undefined}
                aria-label="Brand Color Scheme Customizer"
                className="cb-dock-btn max-lg:hidden"
              >
                <Palette size={18} aria-hidden="true" />
                <span className="cb-tipr">Brand Colors</span>
              </button>

              <button
                type="button"
                onClick={() => go('settings')}
                aria-current={view === 'settings' ? 'page' : undefined}
                aria-label="Settings"
                className="cb-dock-btn max-lg:hidden"
              >
                <Settings size={18} aria-hidden="true" />
                <span className="cb-tipr">Settings</span>
              </button>

              <button
                type="button"
                ref={sheetBtnRef}
                onClick={() => {
                  setBell(false);
                  setMoreSheet((o) => !o);
                }}
                aria-label="All CMS Sections"
                aria-expanded={moreSheet}
                className="cb-dock-btn lg:hidden"
              >
                <MoreHorizontal size={18} aria-hidden="true" />
              </button>

              <span
                className="mx-1 my-2.5 w-px bg-white/15 lg:mx-2.5 lg:my-1 lg:h-px lg:w-auto"
                aria-hidden="true"
              />

              <button
                type="button"
                onClick={() => setBell((b) => !b)}
                aria-label="Sync Activity"
                aria-expanded={bell}
                className="cb-dock-btn"
              >
                <Bell size={18} aria-hidden="true" />
                <span
                  className="absolute right-[11px] top-[10px] h-2 w-2 rounded-full bg-[#10B981] shadow-[0_0_0_2px_var(--cb-dock)]"
                  aria-hidden="true"
                />
                <span className="cb-tipr">Activity</span>
              </button>

              <button
                type="button"
                onClick={(e) =>
                  setThemeTo(theme === 'dark' ? 'light' : 'dark', e.currentTarget)
                }
                aria-label={
                  theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
                }
                className="cb-dock-btn"
              >
                <motion.span
                  key={theme}
                  className="inline-flex"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: BACK }}
                >
                  {theme === 'dark' ? (
                    <Sun size={18} aria-hidden="true" />
                  ) : (
                    <Moon size={18} aria-hidden="true" />
                  )}
                </motion.span>
                <span className="cb-tipr">Theme</span>
              </button>

              {/* Activity Popover */}
              <AnimatePresence>
                {bell && (
                  <div className="absolute bottom-[calc(100%+10px)] left-1/2 w-[min(340px,calc(100vw-24px))] -translate-x-1/2 lg:bottom-auto lg:left-[calc(100%+14px)] lg:top-1/2 lg:translate-x-0 lg:-translate-y-1/2">
                    <motion.div
                      role="dialog"
                      aria-label="CMS & Social Sync Activity"
                      className="cb-float overflow-hidden rounded-[22px] text-[var(--cb-text)]"
                      initial={{ opacity: 0, scale: 0.95, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97, y: 4 }}
                      transition={{ duration: 0.3, ease: BACK }}
                    >
                      <div className="flex items-center justify-between border-b border-[var(--cb-line)] px-4 py-3.5">
                        <b className="text-sm font-bold">Lab Status & Sync</b>
                        <button
                          type="button"
                          className="text-[12px] font-semibold text-[var(--cb-primary-ink)] hover:underline"
                          onClick={() => setBell(false)}
                        >
                          Close
                        </button>
                      </div>
                      <ul className="m-0 list-none p-0 text-xs">
                        <li className="flex items-center justify-between border-b border-[var(--cb-line)] px-4 py-3">
                          <span>Firestore CMS Auth</span>
                          <b className={isAdmin ? 'text-[#059669]' : 'cb-muted'}>
                            {isAdmin ? 'Authorized Admin' : 'Read-only preview'}
                          </b>
                        </li>
                        <li className="flex items-center justify-between border-b border-[var(--cb-line)] px-4 py-3">
                          <span>Connected Social OAuth</span>
                          <b>{connectedPlatforms.length} / 5 platforms</b>
                        </li>
                        <li className="flex items-center justify-between px-4 py-3">
                          <span>Published Sections</span>
                          <b>{Object.keys(sectionUpdatedAt).length} synced</b>
                        </li>
                      </ul>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.nav>
          </div>

          {/* TOP BAR */}
          <motion.header
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3.5 px-4 pb-3 pt-4 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-4 lg:pb-5 lg:pl-[104px] lg:pr-7 lg:pt-[22px]"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EXPO }}
          >
            <button
              type="button"
              onClick={() => go('dashboard')}
              className="inline-flex min-w-0 items-center gap-2.5 rounded-[14px] text-left"
            >
              <span className="grid h-10 w-10 flex-none place-items-center rounded-[13px] bg-[var(--cb-pill)] text-[var(--cb-on-pill)]">
                <QeshawyMark className="h-5 w-5" />
              </span>
              <span className="grid min-w-0 leading-[1.2]">
                <b className="truncate text-[17px] font-bold tracking-[-0.02em] max-md:text-[15px]">
                  {isEn ? 'Qeshawy Admin' : 'لوحة تحكم القيشاوي'}
                </b>
                <small className="cb-muted whitespace-nowrap text-xs max-2xl:hidden">
                  {isEn ? 'Modern Growth Lab · CMS & Social' : 'مختبر النمو الحديث · CMS & Social'}
                </small>
              </span>
            </button>

            <div
              ref={tabsWrap}
              className="relative hidden max-w-full min-w-0 justify-self-center lg:block"
            >
              <PillTabs<ViewId | 'more'>
                variant="ink"
                label="Admin sections"
                value={tabValue}
                onSelect={(v) => {
                  if (v !== 'more') {
                    go(v);
                    return;
                  }
                  moreTabRef.current =
                    tabsWrap.current?.querySelector<HTMLElement>(
                      '[data-tab="more"]'
                    ) ?? null;
                  setMoreMenu((o) => !o);
                }}
                items={tabItems}
              />
              <AnimatePresence>
                {moreMenu && overTabs.length > 0 && (
                  <motion.div
                    className="cb-float absolute right-0 top-[calc(100%+10px)] z-50 w-[230px] rounded-[20px] p-1.5"
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.25, ease: BACK }}
                  >
                    <ul className="m-0 grid list-none gap-0.5 p-0">
                      {overTabs.map((id) => {
                        const P = PAGES[id];
                        const on = view === id;
                        return (
                          <li key={id}>
                            <button
                              type="button"
                              onClick={() => {
                                go(id);
                                setMoreMenu(false);
                              }}
                              className={`flex h-11 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[14px] font-semibold transition-colors ${
                                on
                                  ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                                  : 'hover:bg-[var(--cb-well)]'
                              }`}
                            >
                              <P.icon
                                size={17}
                                aria-hidden="true"
                                className={on ? '' : 'cb-muted'}
                              />
                              {P.label}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-2 justify-self-end">
              <button
                type="button"
                data-testid="admin-replay-tour-btn"
                onClick={handleReplayTour}
                aria-label={isEn ? 'Start Guided Admin Tour' : 'بدء الجولة التعريفية للوحة التحكم'}
                title={isEn ? 'Guided Tour' : 'جولة تعريفية'}
                className="cb-btn cb-btn-sm max-sm:hidden"
              >
                <Compass size={14} aria-hidden="true" />
                <span>{isEn ? 'Guided Tour' : 'جولة تعريفية'}</span>
              </button>

              <button
                type="button"
                data-testid="admin-lang-switch-btn"
                onClick={toggleLang}
                aria-label={
                  isEn
                    ? 'Switch website and dashboard language to Arabic'
                    : 'تبديل لغة الموقع واللوحة إلى الإنجليزية'
                }
                title={isEn ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'}
                className="cb-btn cb-btn-sm"
              >
                <Globe size={14} aria-hidden="true" />
                <span>{lang === 'ar' ? 'الإنجليزية' : 'Arabic'}</span>
              </button>

              <button
                type="button"
                onClick={onBackToSite}
                className="cb-btn cb-btn-sm max-sm:hidden"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                <span>{isEn ? 'Website' : 'الموقع'}</span>
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={() => go('settings')}
                  title={user.email || ownerDisplay}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--cb-glass-2)] pl-1.5 pr-3 shadow-[inset_0_0_0_1px_var(--cb-rim)]"
                >
                  <span
                    className="cb-av h-7 w-7 text-[11px]"
                    style={{ ['--h' as string]: '158' } as CSSProperties}
                  >
                    {initialsOf(ownerDisplay)}
                  </span>
                  <span className="max-w-[110px] truncate text-xs font-semibold max-md:hidden">
                    {isAdmin
                      ? isEn
                        ? 'Admin'
                        : 'مدير'
                      : isEn
                        ? 'Viewer'
                        : 'معاينة'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={handleGoogleSignIn}
                  className="cb-btn cb-btn-emerald cb-btn-sm"
                >
                  <LogIn size={14} aria-hidden="true" />
                  <span>
                    {signingIn
                      ? isEn
                        ? 'Signing in…'
                        : 'جارٍ الدخول…'
                      : isEn
                        ? 'Admin Sign In'
                        : 'دخول الإدارة'}
                  </span>
                </button>
              )}
            </div>
          </motion.header>

          {/* MAIN WORKSPACE */}
          <main
            ref={mainRef}
            className="cb-scroll min-w-0 flex-1 px-4 pb-[120px] sm:px-6 lg:overflow-y-auto lg:pb-10 lg:pl-[104px] lg:pr-7"
          >
            {/* PAGE HEADER: RiseTitle + Sub-Pills + Live Odometer */}
            <div className="mb-5 flex min-h-12 flex-wrap items-center gap-x-[clamp(18px,2.2vw,34px)] gap-y-3 max-md:mb-4">
              <RiseTitle key={view} text={PAGES[view].title} />

              {view === 'site' && (
                <motion.div
                  className="min-w-0 max-w-full max-md:order-3"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, ease: EXPO }}
                >
                  <PillTabs<SiteSubTab>
                    variant="glass"
                    label="Site & Proof subsections"
                    value={siteSubTab}
                    onSelect={setSiteSubTab}
                    items={[
                      { id: 'general', label: 'Hero & General' },
                      { id: 'about', label: 'About & KPIs' },
                      { id: 'cases', label: 'Case Studies' },
                      { id: 'testimonials', label: 'Testimonials' },
                      { id: 'faqs', label: 'FAQs' },
                    ]}
                  />
                </motion.div>
              )}

              <button
                type="button"
                data-testid="admin-header-live-counter-pill"
                onClick={() => {
                  go('dashboard');
                  window.setTimeout(() => {
                    document
                      .getElementById('admin-live-counter-panel')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 120);
                }}
                className={`ml-auto inline-flex h-[34px] cursor-pointer items-center gap-[7px] rounded-full pl-3 pr-[13px] text-[13px] font-semibold text-[#0f172a] transition-opacity hover:opacity-90 ${
                  liveCounterConfig.mode === 'live'
                    ? 'bg-[var(--cb-mint)]'
                    : liveCounterConfig.mode === 'paused'
                      ? 'bg-amber-200'
                      : 'bg-sky-200'
                }`}
                title="Click to control Live Counter (Live / Pause / Manual Adjust)"
              >
                <span
                  className={`relative h-[7px] w-[7px] rounded-full bg-current ${
                    liveCounterConfig.mode === 'live' ? 'cb-ping' : ''
                  }`}
                  aria-hidden="true"
                />
                <Odometer value={liveCount} />
                <span className="font-medium max-md:hidden">
                  {liveCounterConfig.mode === 'live'
                    ? 'active learners'
                    : liveCounterConfig.mode === 'paused'
                      ? 'paused'
                      : 'manual'}
                </span>
              </button>
            </div>

            {/* ADMIN AUTH STATUS BANNER (if not signed in yet) */}
            {!isAdmin && (
              <div className="cb-pane mb-4 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <div className="flex items-center gap-2.5 text-[13px]">
                  <ShieldCheck
                    size={18}
                    className="shrink-0 text-[var(--cb-primary)]"
                    aria-hidden="true"
                  />
                  <span>
                    {user
                      ? `Signed in as ${user.email} (read-only). Sign in with the authorized Qeshawy admin account to publish edits to Firestore.`
                      : 'Sign in with Google Admin account to publish CMS edits directly to the live website (you can preview & test social OAuth right away).'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewGranted(false)}
                    className="cb-btn cb-btn-sm"
                  >
                    <span>Login Screen</span>
                  </button>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={handleGoogleSignIn}
                    className="cb-btn cb-btn-ink cb-btn-sm"
                  >
                    <LogIn size={14} aria-hidden="true" />
                    <span>{signingIn ? 'Opening Google…' : 'Sign in with Google'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* ===============================================================
                VIEW: SMART MARKETER DIPLOMA (دبلومة المسوق الذكي V1.0)
               =============================================================== */}
            {view === 'diploma' && (
              <AdminDiplomaPanel
                isAdmin={isAdmin}
                diplomaData={content.diploma}
                onApplyLocalDiploma={(next) => applySectionLocal('diploma', next)}
                onSaveDiploma={(next) => saveSection('diploma', next)}
                onRequestSignIn={handleGoogleSignIn}
                onToast={(msg) => toast(msg)}
              />
            )}

            {/* ===============================================================
                VIEW: MARKETING, AFFILIATES, DISCOUNT CODES & TRAFFIC
               =============================================================== */}
            {view === 'marketing' && (
              <AdminMarketingPanel
                isAdmin={isAdmin}
                marketingData={content.marketing}
                firestoreOrders={crmOrders}
                onSaveMarketing={(next) => saveSection('marketing', next)}
                onApplyLocalMarketing={(next) => applySectionLocal('marketing', next)}
                onRefreshOrders={() => void handleRefreshCrm()}
                onRequestSignIn={handleGoogleSignIn}
                onToast={(msg) => toast(msg)}
              />
            )}

            {/* ===============================================================
                VIEW: LEADS & ORDERS CRM (Live Firestore Pipeline)
               =============================================================== */}
            {view === 'crm' && (
              <AdminCrmPanel
                isAdmin={isAdmin}
                orders={crmOrders}
                consults={crmConsults}
                syncError={crmError}
                loading={crmLoading}
                refreshing={crmRefreshing}
                onRefresh={() => void handleRefreshCrm()}
                onRequestSignIn={handleGoogleSignIn}
                onToast={(msg) => toast(msg)}
              />
            )}

            {/* ===============================================================
                VIEW 1: ANALYTICS & LIVE SOCIAL DASHBOARD (Corbel Craft)
               =============================================================== */}
            {view === 'dashboard' && (
              <div className="flex flex-col gap-4">
                <motion.div
                  className="flex flex-wrap items-center justify-between gap-2.5"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.1 }}
                >
                  <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
                    <div className="max-sm:w-full max-sm:[&>div]:w-full">
                      <Segmented
                        tabs
                        label="Analytics channel scope"
                        items={SCOPES}
                        value={scope}
                        onChange={setScope}
                      />
                    </div>
                    <div
                      data-testid="date-range-selector"
                      className="max-sm:w-full max-sm:[&>div]:w-full"
                    >
                      <Segmented
                        tabs
                        label="Analytics date range"
                        items={DATE_RANGE_OPTIONS.map((r) => ({
                          id: r.id,
                          label: r.label,
                        }))}
                        value={dateRange}
                        onChange={setDateRange}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
                    <button
                      type="button"
                      disabled={loadingSocial}
                      className="cb-btn max-sm:flex-1"
                      onClick={() => void loadSocialAnalytics(true)}
                    >
                      <RefreshCw
                        size={15}
                        className={loadingSocial ? 'animate-spin' : ''}
                        aria-hidden="true"
                      />
                      <span>Sync Social</span>
                    </button>
                    <button
                      type="button"
                      data-testid="admin-export-enrollments-csv-btn"
                      className="cb-btn max-sm:flex-1"
                      onClick={handleExportEnrollmentsCsv}
                    >
                      <FileSpreadsheet size={15} aria-hidden="true" />
                      <span>
                        {isEn ? 'Export Enrollments CSV' : 'تصدير إحصائيات الطلاب'}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="cb-btn max-sm:flex-1"
                      onClick={exportAnalyticsCsv}
                    >
                      <Download size={15} aria-hidden="true" />
                      <span>Export CSV</span>
                    </button>
                    <button
                      type="button"
                      data-testid="open-pdf-report-btn"
                      className="cb-btn cb-btn-emerald max-sm:w-full"
                      onClick={() => setPdfModalOpen(true)}
                    >
                      <FileText size={15} aria-hidden="true" />
                      <span>PDF Report</span>
                    </button>
                  </div>
                </motion.div>

                <div className="@container">
                  <div className="grid grid-cols-12 gap-4 max-sm:gap-3">
                    {/* 4 CORBEL KPI TILES (SOCIAL + SALES DYNAMICALLY FILTERED BY DATE RANGE) */}
                    <section
                      aria-label="Key social and sales metrics"
                      className="col-span-12 grid grid-cols-2 gap-4 max-sm:gap-2.5 @[760px]:grid-cols-4"
                    >
                      <KpiTile
                        i={0}
                        tone="sky"
                        testId="kpi-followers"
                        label={filteredAnalytics.kpis.followersLabel}
                        tip={`Followers across connected social accounts (${filteredAnalytics.meta.periodCaption}).`}
                        value={filteredAnalytics.kpis.followers}
                        format={num}
                        delta={filteredAnalytics.kpis.followersDelta}
                        compareLabel={filteredAnalytics.meta.comparisonLabel}
                        more="Manage social accounts"
                        onMore={() => go('social')}
                      >
                        <MiniBars
                          values={filteredAnalytics.kpis.followersMiniBars}
                          delay={0.2}
                        />
                      </KpiTile>

                      <KpiTile
                        i={1}
                        tone="mint"
                        testId="kpi-views"
                        label={filteredAnalytics.kpis.viewsLabel}
                        tip={`Total video & social reach for ${filteredAnalytics.meta.label}.`}
                        value={filteredAnalytics.kpis.views}
                        format={num}
                        delta={filteredAnalytics.kpis.viewsDelta}
                        compareLabel={filteredAnalytics.meta.comparisonLabel}
                        more="Edit videos & VSL"
                        onMore={() => go('videos')}
                      >
                        <Spark
                          series={filteredAnalytics.kpis.viewsSpark}
                          delay={0.2}
                        />
                      </KpiTile>

                      <KpiTile
                        i={2}
                        tone="lemon"
                        testId="kpi-sales"
                        label={filteredAnalytics.kpis.salesLabel}
                        tip={`Attributed course & toolkit revenue (${filteredAnalytics.kpis.salesOrders} enrollments in ${filteredAnalytics.meta.label}).`}
                        value={filteredAnalytics.kpis.salesRevenueUsd}
                        format={(n) => `$${num(n)}`}
                        delta={filteredAnalytics.kpis.salesDelta}
                        compareLabel={filteredAnalytics.meta.comparisonLabel}
                        more={`${num(filteredAnalytics.kpis.salesOrders)} enrollments · Pricing`}
                        onMore={() => go('pricing')}
                      >
                        <MiniRing
                          share={filteredAnalytics.kpis.salesTargetShare}
                          delay={0.2}
                        />
                      </KpiTile>

                      <KpiTile
                        i={3}
                        tone="coral"
                        testId="kpi-engagement"
                        label="Engagement Rate"
                        tip={`Average likes, comments & saves share for ${filteredAnalytics.meta.label}.`}
                        value={filteredAnalytics.kpis.engagementRatePct / 100}
                        format={(n) => pct(n, 1)}
                        delta={filteredAnalytics.kpis.engagementDelta}
                        compareLabel={filteredAnalytics.meta.comparisonLabel}
                        points
                        more="Edit courses & playbooks"
                        onMore={() => go('courses')}
                      >
                        <Equaliser
                          values={filteredAnalytics.kpis.eqBars}
                          delay={0.2}
                        />
                      </KpiTile>
                    </section>

                    {/* LIVE FIRESTORE CRM SHORTCUT STRIP */}
                    <section
                      aria-label="Live Firestore CRM summary"
                      data-testid="dashboard-crm-strip"
                      className="cb-pane col-span-12 flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]">
                          <Database size={18} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-[14.5px] font-semibold">
                              Firestore Leads &amp; Orders CRM
                            </h2>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                isAdmin
                                  ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
                                  : 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]'
                              }`}
                            >
                              {isAdmin ? 'Live Sync' : 'Admin Protected'}
                            </span>
                          </div>
                          <p className="cb-muted truncate text-[12px]">
                            {isAdmin
                              ? `${crmOrders.length} payment order(s) (${crmOrders.filter((o) => o.status === 'new').length} new) · ${crmConsults.length} consulting lead(s) (${crmConsults.filter((c) => c.status === 'new').length} new) · DB: ${FIRESTORE_CRM_DATABASE_ID}`
                              : `Sign in with the verified admin account to view, add, and update live orders and consulting leads (${FIRESTORE_CRM_DATABASE_ID}).`}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {isAdmin && (
                          <button
                            type="button"
                            disabled={crmRefreshing}
                            onClick={() => void handleRefreshCrm()}
                            className="cb-btn cb-btn-sm"
                          >
                            <RefreshCw
                              size={13}
                              className={crmRefreshing ? 'animate-spin' : ''}
                              aria-hidden="true"
                            />
                            <span>Sync CRM</span>
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid="dashboard-open-crm-btn"
                          onClick={() => go('crm')}
                          className="cb-btn cb-btn-emerald cb-btn-sm"
                        >
                          <Inbox size={14} aria-hidden="true" />
                          <span>Open CRM</span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </section>

                    {/* LIVE COURSE & STUDENT COUNTER CONTROL PANEL */}
                    <AdminLiveCounterPanel
                      content={content}
                      config={liveCounterConfig}
                      liveTickDelta={liveTickDelta}
                      saving={saving}
                      isAdmin={isAdmin}
                      onUpdateConfig={(next, persist) =>
                        void handleUpdateLiveCounterConfig(next, persist)
                      }
                    />

                    {/* LIVE YOUTUBE DATA API V3 STRIP */}
                    <YouTubeLivePanel
                      variant="compact"
                      data={ytLive}
                      deltas={ytDeltas}
                      loading={ytLoading}
                      autoRefresh={ytAutoRefresh}
                      channelInput={ytChannelHandle}
                      onRefresh={() => void loadYouTubeLive(true)}
                      onToggleAutoRefresh={() => setYtAutoRefresh((v) => !v)}
                      onOpenSocialTab={() => go('social')}
                    />

                    {/* DARK CORBEL OCEAN GAUGE */}
                    <Land
                      i={1}
                      className="cb-ocean col-span-12 flex flex-col p-5 max-sm:p-4 @[700px]:grid @[700px]:grid-cols-2 @[700px]:items-center @[700px]:gap-x-6 @[1100px]:col-span-4 @[1100px]:flex"
                      label="Growth Lab Score"
                    >
                      <header className="mb-3.5 flex min-h-8 w-full items-center justify-between gap-2 @[700px]:col-span-2">
                        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
                          Growth Lab Readiness{' '}
                          <InfoDot text="Composite index combining connected social OAuth accounts, live CMS sections, and engagement." />
                        </h2>
                        <ChartExportControl
                          chartId="gauge"
                          chartLabel="Growth Lab Readiness"
                          busy={exportingChartId === 'gauge'}
                          darkSurface
                          onExport={(id, fmt) => void handleExportChart(id, fmt)}
                        />
                      </header>
                      <Gauge
                        score={filteredAnalytics.growthScore}
                        scoreD={filteredAnalytics.growthScoreDelta}
                      />
                      <div className="flex flex-col @[1100px]:contents">
                        <div className="mt-4 grid gap-1">
                          <h3 className="text-sm font-semibold">
                            {connectedPlatforms.length > 0
                              ? `${connectedPlatforms.length} live channels streaming`
                              : 'Connect your social accounts'}
                          </h3>
                          <p className="cb-muted text-[12.5px]">
                            {connectedPlatforms.length > 0
                              ? 'Metrics update directly from YouTube, Meta, LinkedIn, TikTok & Snapchat APIs.'
                              : 'Log in via OAuth below to pull real-time subscriber, view, and engagement metrics.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => go('social')}
                          className="mt-auto inline-flex items-center gap-1.5 self-start pt-3.5 text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current"
                        >
                          Connect social OAuth <ArrowRight size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </Land>

                    {/* TRAVELLING LENS AUDIENCE & SALES CHART */}
                    <Land
                      i={2}
                      className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-8"
                      label="Audience and Sales Trend"
                    >
                      <AudienceChart
                        chart={filteredAnalytics.chart}
                        dateRange={dateRange}
                        periodCaption={filteredAnalytics.meta.periodCaption}
                        compareLabel={filteredAnalytics.meta.comparisonLabel}
                        year={audienceYear}
                        onYearChange={setAudienceYear}
                        exportSlot={
                          <ChartExportControl
                            chartId="audience"
                            chartLabel={filteredAnalytics.chart.title}
                            busy={exportingChartId === 'audience'}
                            onExport={(id, fmt) => void handleExportChart(id, fmt)}
                          />
                        }
                      />
                    </Land>

                    {/* HEATMAP */}
                    <Land
                      i={3}
                      className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-7"
                      label="Audience Peak Hours"
                    >
                      <Heatmap
                        matrix={filteredAnalytics.heatmapMatrix}
                        animKey={`${scope}-${dateRange}`}
                        periodCaption={filteredAnalytics.meta.periodCaption}
                        exportSlot={
                          <ChartExportControl
                            chartId="heatmap"
                            chartLabel="Audience Peak Hours"
                            busy={exportingChartId === 'heatmap'}
                            onExport={(id, fmt) => void handleExportChart(id, fmt)}
                          />
                        }
                      />
                    </Land>

                    {/* CHANNEL DONUT */}
                    <Land
                      i={4}
                      className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-5"
                      label="Channel Breakdown"
                    >
                      <ChannelDonut
                        parts={filteredAnalytics.channelParts}
                        total={filteredAnalytics.channelTotal}
                        label="Channel Reach Split"
                        delta={filteredAnalytics.channelDelta}
                        compareLabel={filteredAnalytics.meta.comparisonLabel}
                        exportSlot={
                          <ChartExportControl
                            chartId="channels"
                            chartLabel="Channel Reach Split"
                            busy={exportingChartId === 'channels'}
                            onExport={(id, fmt) => void handleExportChart(id, fmt)}
                          />
                        }
                      />
                    </Land>

                    {/* LIVE OAUTH SOCIAL CONNECTIONS QUICK GRID */}
                    <Land
                      i={5}
                      className="cb-pane col-span-12 p-5 max-sm:p-4"
                      label="Live Social OAuth Accounts"
                    >
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="text-[15px] font-semibold">
                            Live Social Media Accounts (OAuth 2.0)
                          </h2>
                          <p className="cb-muted text-xs">
                            Sign in with your YouTube, Instagram/Facebook, LinkedIn, TikTok, or Snapchat accounts to pull real live analytics.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={copyCallbackUri}
                          className="cb-btn cb-btn-sm"
                        >
                          <Copy size={13} aria-hidden="true" />
                          <span>Copy OAuth Callback URI</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
                        {socialPlatforms.map((plat) => (
                          <div
                            key={plat.platformId}
                            className="flex flex-col justify-between rounded-[18px] bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <b className="text-[13.5px] font-bold">
                                  {plat.displayName}
                                </b>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                                    plat.connected
                                      ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
                                      : plat.configured
                                        ? 'bg-[var(--cb-sea-soft)] text-[var(--cb-sea)]'
                                        : 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]'
                                  }`}
                                >
                                  {plat.connected
                                    ? 'Live'
                                    : plat.configured
                                      ? 'Ready'
                                      : 'Needs Keys'}
                                </span>
                              </div>
                              <p dir="rtl" className="cb-faint mt-0.5 text-xs">
                                {plat.arabicLabel}
                              </p>

                              {plat.connected ? (
                                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[var(--cb-well)] p-2.5 text-xs">
                                  <div>
                                    <span className="cb-faint block text-[10px]">
                                      Followers
                                    </span>
                                    <b>{compactNum(plat.followers)}</b>
                                  </div>
                                  <div>
                                    <span className="cb-faint block text-[10px]">
                                      Views
                                    </span>
                                    <b>{compactNum(plat.views)}</b>
                                  </div>
                                </div>
                              ) : (
                                <p className="cb-faint mt-3 text-[11.5px] leading-snug">
                                  {plat.configured
                                    ? 'Credentials active — click Connect to sign in.'
                                    : `Add ${plat.missingVars.join(' & ')} in Secrets.`}
                                </p>
                              )}
                              {plat.error && (
                                <p className="mt-2 text-[11px] text-[var(--cb-down)]">
                                  {plat.error}
                                </p>
                              )}
                            </div>

                            <div className="mt-3.5 flex gap-2">
                              {plat.connected ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleDisconnectSocial(plat.platformId)
                                  }
                                  className="cb-btn cb-btn-sm w-full"
                                >
                                  <Unlink size={13} aria-hidden="true" />
                                  <span>Disconnect</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={connectingId === plat.platformId}
                                  onClick={() =>
                                    void handleConnectSocial(plat.platformId)
                                  }
                                  className="cb-btn cb-btn-ink cb-btn-sm w-full"
                                >
                                  <Link2 size={13} aria-hidden="true" />
                                  <span>
                                    {connectingId === plat.platformId
                                      ? 'Opening…'
                                      : 'Connect Account'}
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </Land>
                  </div>
                </div>
              </div>
            )}

            {/* ===============================================================
                VIEW 2: COURSES & HERO 3D PLAYBOOKS CMS
               =============================================================== */}
            {view === 'courses' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <label className="relative min-w-0 flex-[1_1_240px] sm:max-w-[340px]">
                    <span className="sr-only">Search courses</span>
                    <Search
                      size={16}
                      className="cb-faint pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      className="cb-input rounded-full pl-9"
                      placeholder="Filter courses by title or category"
                      value={courseSearch}
                      onChange={(e) => setCourseSearch(e.target.value)}
                    />
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const newProg: ProgramItem = {
                          id: `course-${Date.now()}`,
                          category: 'growth',
                          categoryLabel: 'التسويق الرقمي ونمو المبيعات',
                          title: 'برنامج تطبيقي جديد',
                          englishTitle: 'New Applied Growth Program',
                          formatLabel: 'أدوات جاهزة + مهام مقيّمة',
                          durationLabel: '6 أسابيع',
                          summary: 'وصف مختصر لمخرجات البرنامج الجديد.',
                          outcomes: ['إتقان بناء خطة النمو والأرقام'],
                          toolsIncluded: ['قالب Media Plan وحاسبة ROAS'],
                          curriculum: [
                            {
                              code: 'M01',
                              title: 'الوحدة الأولى — التأسيس العملي',
                              duration: 'الأسبوع 1',
                              topics: ['محور تطبيقي 1', 'محور تطبيقي 2'],
                              deliverable: 'مهمة تطبيقية: تسليم خطة العمل الأولى',
                            },
                          ],
                          ctaLabel: 'احجز مقعدك الآن',
                          ctaAction: 'checkout-cohort',
                        };
                        const next = [...programsDraft, newProg];
                        setProgramsDraft(next);
                        setEditingProgramIdx(next.length - 1);
                      }}
                      className="cb-btn"
                    >
                      <Plus size={15} aria-hidden="true" />
                      <span>Add Course</span>
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        void persistSection(
                          'courses',
                          {
                            programs: programsDraft,
                            playbooks: playbooksDraft,
                            paidCourses: paidCoursesDraft,
                          },
                          'Courses & Paid Storefront'
                        )
                      }
                      className="cb-btn cb-btn-emerald"
                    >
                      <Save size={15} aria-hidden="true" />
                      <span>{saving ? 'Publishing…' : 'Publish Courses'}</span>
                    </button>
                  </div>
                </div>

                {/* Courses Table (Corbel Style) */}
                <Land i={0} className="cb-pane overflow-hidden" label="Courses table">
                  <div className="cb-scroll overflow-x-auto">
                    <table className="w-full border-collapse text-[13.5px]">
                      <thead>
                        <tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs">
                          <th className="border-b border-[var(--cb-line)] py-2.5 pl-5 pr-3.5 font-semibold">
                            Course / Program
                          </th>
                          <th className="border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold">
                            Category
                          </th>
                          <th className="border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold max-md:hidden">
                            Duration
                          </th>
                          <th className="border-b border-[var(--cb-line)] px-3.5 py-2.5 text-right font-semibold">
                            Modules
                          </th>
                          <th className="border-b border-[var(--cb-line)] py-2.5 pl-3.5 pr-5 text-right font-semibold">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPrograms.map((prog) => {
                          const realIdx = programsDraft.findIndex(
                            (p) => p.id === prog.id
                          );
                          return (
                            <tr
                              key={prog.id}
                              onClick={() => setEditingProgramIdx(realIdx)}
                              className="cb-row cursor-pointer border-b border-[var(--cb-line)] last:border-b-0"
                            >
                              <td className="py-3 pl-5 pr-3.5">
                                <b dir="rtl" className="block font-semibold">
                                  {prog.title}
                                </b>
                                <small className="cb-faint block text-xs">
                                  {prog.englishTitle}
                                </small>
                              </td>
                              <td className="px-3.5 py-3">
                                <span className="rounded-full bg-[var(--cb-primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--cb-primary-ink)]">
                                  {prog.category}
                                </span>
                              </td>
                              <td className="cb-muted px-3.5 py-3 max-md:hidden">
                                {prog.durationLabel}
                              </td>
                              <td className="px-3.5 py-3 text-right font-semibold">
                                {prog.curriculum.length}
                              </td>
                              <td
                                className="py-3 pl-3.5 pr-5 text-right"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="inline-flex gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setEditingProgramIdx(realIdx)}
                                    className="cb-btn cb-btn-sm"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Delete ${prog.title}`}
                                    onClick={() =>
                                      setProgramsDraft((prev) =>
                                        prev.filter((_, i) => i !== realIdx)
                                      )
                                    }
                                    className="cb-btn cb-btn-sm text-[var(--cb-down)]"
                                  >
                                    <Trash2 size={14} aria-hidden="true" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Land>

                {/* Hero 3D Hardcover Playbooks Grid */}
                <Land i={1} className="cb-pane p-5" label="Hero 3D Playbooks">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="text-[15px] font-semibold">
                        Hero 3D Hardcover Playbooks ({playbooksDraft.length})
                      </h2>
                      <p className="cb-muted text-xs">
                        Interactive 3D hardcover books displayed inside the Elias Editorial Hero.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {playbooksDraft.map((book, idx) => (
                      <button
                        key={book.title + idx}
                        type="button"
                        onClick={() => setEditingPlaybookIdx(idx)}
                        className="flex flex-col justify-between rounded-[18px] bg-[var(--cb-surface-2)] p-4 text-left shadow-[inset_0_0_0_1px_var(--cb-line)] transition-transform hover:-translate-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="h-4 w-4 rounded-full border border-black/15"
                            style={{ background: book.colors.spine }}
                          />
                          <span dir="rtl" className="cb-faint text-xs">
                            {book.label}
                          </span>
                        </div>
                        <b className="mt-2.5 block text-sm font-bold">
                          {book.title}
                        </b>
                        <p dir="rtl" className="cb-muted mt-1 line-clamp-2 text-xs">
                          {book.text}
                        </p>
                      </button>
                    ))}
                  </div>
                </Land>

                {/* Paid Courses & Payment Gateways Storefront CMS */}
                <AdminPaidCoursesPanel
                  paidCourses={paidCoursesDraft}
                  onChange={setPaidCoursesDraft}
                  saving={saving}
                  onToast={toast}
                  onPublish={() =>
                    void persistSection(
                      'courses',
                      {
                        programs: programsDraft,
                        playbooks: playbooksDraft,
                        paidCourses: paidCoursesDraft,
                      },
                      'Paid Courses & Payment Gateways'
                    )
                  }
                />
              </div>
            )}

            {/* ===============================================================
                VIEW 3: PRICING & PLANS (الأسعار والباقات)
               =============================================================== */}
            {view === 'pricing' && (
              <AdminPricingPanel
                isAdmin={isAdmin}
                pricingData={content.pricing}
                onApplyLocalPricing={(next) => applySectionLocal('pricing', next)}
                onSavePricing={(next) => saveSection('pricing', next)}
                onToast={(msg) => toast(msg)}
              />
            )}

            {/* ===============================================================
                VIEW 4: MEDIA & PHOTOS CMS
               =============================================================== */}
            {view === 'media' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <p className="cb-muted text-[13px]">
                    Update Hero studio portrait, Editorial 7-slice banner, video thumbnails, and media gallery URLs.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setMediaDraft((prev) => ({
                          ...prev,
                          galleryPhotos: [
                            ...prev.galleryPhotos,
                            {
                              id: `photo-${Date.now()}`,
                              title: 'صورة جديدة',
                              caption: 'وصف الصورة',
                              url: '/src/assets/hero-studio.png',
                            },
                          ],
                        }))
                      }
                      className="cb-btn"
                    >
                      <Plus size={15} aria-hidden="true" />
                      <span>Add Photo</span>
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        const urls = [
                          mediaDraft.heroStudio,
                          mediaDraft.editorialBanner,
                          mediaDraft.ytAttribution,
                          mediaDraft.ytCpmCpa,
                          mediaDraft.ytMarketingPlan,
                          ...mediaDraft.galleryPhotos.map((p) => p.url),
                        ];
                        if (urls.some((u) => !isSafeUrl(u))) {
                          toast(
                            'Invalid URL detected. Use https:// or local /src/assets/ paths only.'
                          );
                          return;
                        }
                        void persistSection('media', mediaDraft, 'Media & Photos');
                      }}
                      className="cb-btn cb-btn-emerald"
                    >
                      <Save size={15} aria-hidden="true" />
                      <span>{saving ? 'Publishing…' : 'Publish Media'}</span>
                    </button>
                  </div>
                </div>

                {/* Core Hero & Editorial Images */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {(
                    [
                      ['heroStudio', 'Hero Studio Portrait'],
                      ['editorialBanner', 'Editorial 7-Slice Banner'],
                      ['ytAttribution', 'YouTube Cover 1 (Attribution)'],
                      ['ytCpmCpa', 'YouTube Cover 2 (CPM vs CPA)'],
                      ['ytMarketingPlan', 'YouTube Cover 3 (Marketing Plan)'],
                    ] as const
                  ).map(([field, label], idx) => (
                    <Land
                      key={field}
                      i={idx}
                      className="cb-pane flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
                      label={label}
                    >
                      <img
                        src={sanitizeUrl(
                          mediaDraft[field],
                          '/src/assets/hero-studio.png'
                        )}
                        alt={label}
                        className="h-24 w-32 shrink-0 rounded-2xl object-cover bg-slate-200"
                      />
                      <div className="grid min-w-0 flex-1 gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <b className="text-sm font-bold">{label}</b>
                          <label className="cb-btn cb-btn-sm cursor-pointer">
                            <UploadCloud size={12} aria-hidden="true" />
                            <span>
                              {uploadingMediaField === field ? 'Uploading…' : 'Upload'}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) void handleUploadImageAsset(field, file);
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>
                        <input
                          className="cb-input text-xs"
                          value={mediaDraft[field]}
                          onChange={(e) =>
                            setMediaDraft((prev) => ({
                              ...prev,
                              [field]: e.target.value,
                            }))
                          }
                          placeholder="https://... or /uploads/..."
                        />
                        {!isSafeUrl(mediaDraft[field]) && (
                          <span className="text-[11px] text-[var(--cb-down)]">
                            Must be an https:// URL or /uploads/ path
                          </span>
                        )}
                      </div>
                    </Land>
                  ))}
                </div>

                {/* Gallery Photos */}
                <Land i={5} className="cb-pane p-5" label="Gallery photos">
                  <h2 className="mb-3 text-[15px] font-semibold">
                    Managed Media Library ({mediaDraft.galleryPhotos.length})
                  </h2>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {mediaDraft.galleryPhotos.map((photo, idx) => (
                      <div
                        key={photo.id}
                        className="flex flex-col gap-2.5 rounded-[18px] bg-[var(--cb-surface-2)] p-3.5 shadow-[inset_0_0_0_1px_var(--cb-line)]"
                      >
                        <div className="relative h-32 overflow-hidden rounded-xl bg-slate-200">
                          <img
                            src={sanitizeUrl(
                              photo.url,
                              '/src/assets/hero-studio.png'
                            )}
                            alt={photo.title}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            aria-label="Delete photo"
                            onClick={() =>
                              setMediaDraft((prev) => ({
                                ...prev,
                                galleryPhotos: prev.galleryPhotos.filter(
                                  (_, i) => i !== idx
                                ),
                              }))
                            }
                            className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-slate-950/75 text-white hover:bg-red-600"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                        <input
                          dir="rtl"
                          className="cb-input h-9 text-xs font-semibold"
                          value={photo.title}
                          onChange={(e) =>
                            setMediaDraft((prev) => ({
                              ...prev,
                              galleryPhotos: prev.galleryPhotos.map((p, i) =>
                                i === idx ? { ...p, title: e.target.value } : p
                              ),
                            }))
                          }
                        />
                        <input
                          className="cb-input h-9 text-xs"
                          value={photo.url}
                          onChange={(e) =>
                            setMediaDraft((prev) => ({
                              ...prev,
                              galleryPhotos: prev.galleryPhotos.map((p, i) =>
                                i === idx ? { ...p, url: e.target.value } : p
                              ),
                            }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                </Land>

                {/* Videos Upload, Free/Paid Separation & Add Reels by Link directly inside Media */}
                <AdminMediaVideosPanel
                  videosDraft={videosDraft}
                  paidCourses={paidCoursesDraft}
                  onChange={setVideosDraft}
                  onEditLesson={(idx) => setEditingLessonIdx(idx)}
                  saving={saving}
                  onToast={toast}
                  onPublishVideos={() =>
                    void persistSection('videos', videosDraft, 'Videos & Reels')
                  }
                />
              </div>
            )}

            {/* ===============================================================
                VIEW 5: VIDEOS & VSL CMS
               =============================================================== */}
            {view === 'videos' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <p className="cb-muted text-[13px]">
                    Manage the Hero VSL lecture modal and YouTube Smart Marketing video lessons.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const nextLesson: VideoLessonItem = {
                          id: `yt-${Date.now()}`,
                          title: 'درس عملي جديد في تسويق النمو',
                          category: 'Growth Strategy',
                          duration: '14:30',
                          summary: 'ملخص تنفيذي لأهم النقاط التطبيقية في الفيديو.',
                          image: MEDIA_ASSETS.ytAttribution,
                          url: 'https://youtube.com/@qeshawy',
                        };
                        const nextList = [...videosDraft.lessons, nextLesson];
                        setVideosDraft((prev) => ({ ...prev, lessons: nextList }));
                        setEditingLessonIdx(nextList.length - 1);
                      }}
                      className="cb-btn"
                    >
                      <Plus size={15} aria-hidden="true" />
                      <span>Add Video</span>
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        void persistSection('videos', videosDraft, 'Videos & VSL')
                      }
                      className="cb-btn cb-btn-emerald"
                    >
                      <Save size={15} aria-hidden="true" />
                      <span>{saving ? 'Publishing…' : 'Publish Videos'}</span>
                    </button>
                  </div>
                </div>

                {/* VSL Lecture Settings */}
                <Land i={0} className="cb-pane p-5" label="Hero VSL lecture">
                  <h2 className="mb-3 text-[15px] font-semibold">
                    Hero VSL Lecture & YouTube Channel
                  </h2>
                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                    <label className="grid gap-1">
                      <span className="cb-faint text-xs font-semibold">
                        VSL Title (Arabic)
                      </span>
                      <input
                        dir="rtl"
                        className="cb-input"
                        value={videosDraft.vslTitle}
                        onChange={(e) =>
                          setVideosDraft((p) => ({
                            ...p,
                            vslTitle: e.target.value,
                          }))
                        }
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          Duration (mm:ss)
                        </span>
                        <input
                          className="cb-input"
                          value={videosDraft.vslDuration}
                          onChange={(e) =>
                            setVideosDraft((p) => ({
                              ...p,
                              vslDuration: e.target.value,
                            }))
                          }
                        />
                      </label>
                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          Channel Videos Badge
                        </span>
                        <input
                          className="cb-input"
                          value={videosDraft.youtubeVideoCountLabel}
                          onChange={(e) =>
                            setVideosDraft((p) => ({
                              ...p,
                              youtubeVideoCountLabel: e.target.value,
                            }))
                          }
                        />
                      </label>
                    </div>
                    <label className="grid gap-1">
                      <span className="cb-faint text-xs font-semibold">
                        VSL YouTube URL
                      </span>
                      <input
                        className="cb-input"
                        value={videosDraft.vslYoutubeUrl}
                        onChange={(e) =>
                          setVideosDraft((p) => ({
                            ...p,
                            vslYoutubeUrl: e.target.value,
                          }))
                        }
                      />
                    </label>
                    <label className="grid gap-1">
                      <span className="cb-faint text-xs font-semibold">
                        Channel URL
                      </span>
                      <input
                        className="cb-input"
                        value={videosDraft.youtubeChannelUrl}
                        onChange={(e) =>
                          setVideosDraft((p) => ({
                            ...p,
                            youtubeChannelUrl: e.target.value,
                          }))
                        }
                      />
                    </label>
                    <label className="grid gap-1 md:col-span-2">
                      <span className="cb-faint text-xs font-semibold">
                        VSL Summary (Arabic)
                      </span>
                      <textarea
                        dir="rtl"
                        rows={2}
                        className="cb-textarea"
                        value={videosDraft.vslSummary}
                        onChange={(e) =>
                          setVideosDraft((p) => ({
                            ...p,
                            vslSummary: e.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>
                </Land>

                {/* Free vs Paid Videos Upload & Reels Manager */}
                <AdminMediaVideosPanel
                  videosDraft={videosDraft}
                  paidCourses={paidCoursesDraft}
                  onChange={setVideosDraft}
                  onEditLesson={(idx) => setEditingLessonIdx(idx)}
                  saving={saving}
                  onToast={toast}
                  onPublishVideos={() =>
                    void persistSection('videos', videosDraft, 'Videos & Reels')
                  }
                />
              </div>
            )}

            {/* ===============================================================
                VIEW 6: SOCIAL LINKS & LIVE OAUTH MANAGER
               =============================================================== */}
            {view === 'social' && (
              <div className="flex flex-col gap-4">
                {/* Real-time YouTube Data API v3 Live Studio */}
                <YouTubeLivePanel
                  variant="full"
                  data={ytLive}
                  deltas={ytDeltas}
                  loading={ytLoading}
                  autoRefresh={ytAutoRefresh}
                  channelInput={ytChannelHandle}
                  onChannelInputChange={setYtChannelHandle}
                  onApplyChannel={() => void loadYouTubeLive(false, ytChannelHandle)}
                  onRefresh={() => void loadYouTubeLive(true, ytChannelHandle)}
                  onToggleAutoRefresh={() => setYtAutoRefresh((v) => !v)}
                  onConnectOAuth={() => void handleConnectSocial('youtube')}
                  connectingOAuth={connectingId === 'youtube'}
                />

                {/* OAuth Live Account Login Panel */}
                <Land i={0} className="cb-pane p-5" label="OAuth live analytics login">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-[16px] font-bold">
                        Connect Admin Social Accounts for Live Analytics
                      </h2>
                      <p className="cb-muted text-xs">
                        Each button opens an official OAuth 2.0 login popup. Access tokens remain strictly on the backend server in HttpOnly cookies.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={copyCallbackUri}
                        className="cb-btn cb-btn-sm"
                      >
                        <Copy size={13} aria-hidden="true" />
                        <span>Copy Redirect URI</span>
                      </button>
                      <button
                        type="button"
                        disabled={loadingSocial}
                        onClick={() => void loadSocialAnalytics(true)}
                        className="cb-btn cb-btn-ink cb-btn-sm"
                      >
                        <RefreshCw
                          size={13}
                          className={loadingSocial ? 'animate-spin' : ''}
                          aria-hidden="true"
                        />
                        <span>Refresh Live Stats</span>
                      </button>
                    </div>
                  </div>

                  {oauthRedirectUri && (
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--cb-well)] px-4 py-2.5 text-xs">
                      <span className="cb-muted font-semibold">
                        Registered OAuth Callback URI:
                      </span>
                      <code className="font-mono text-[12px] font-semibold">
                        {oauthRedirectUri}
                      </code>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
                    {socialPlatforms.map((plat) => (
                      <div
                        key={plat.platformId}
                        className="flex flex-col justify-between rounded-[20px] bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <b className="text-[14.5px] font-bold">
                                {plat.displayName}
                              </b>
                              <p dir="rtl" className="cb-faint text-xs">
                                {plat.arabicLabel}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                plat.connected
                                  ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
                                  : plat.configured
                                    ? 'bg-[var(--cb-sea-soft)] text-[var(--cb-sea)]'
                                    : 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]'
                              }`}
                            >
                              {plat.connected
                                ? 'Connected'
                                : plat.configured
                                  ? 'Ready to Login'
                                  : 'Setup Required'}
                            </span>
                          </div>

                          {plat.connected ? (
                            <div className="mt-3 space-y-2">
                              <p className="text-xs font-semibold">
                                {plat.accountName}{' '}
                                <span className="cb-faint">{plat.handle}</span>
                              </p>
                              <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--cb-well)] p-2.5 text-center text-xs">
                                <div>
                                  <span className="cb-faint block text-[10px]">
                                    Followers
                                  </span>
                                  <b>{compactNum(plat.followers)}</b>
                                </div>
                                <div>
                                  <span className="cb-faint block text-[10px]">
                                    Views
                                  </span>
                                  <b>{compactNum(plat.views)}</b>
                                </div>
                                <div>
                                  <span className="cb-faint block text-[10px]">
                                    Eng.
                                  </span>
                                  <b>{plat.engagementRate}%</b>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <p className="cb-muted mt-3 text-xs">
                              {plat.configured
                                ? 'OAuth app credentials detected on server. Click below to sign in.'
                                : `Missing env secrets: ${plat.missingVars.join(', ')}`}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-3">
                          <a
                            href={plat.developerPortalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="cb-muted inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                          >
                            <span>Dev Portal</span>
                            <ExternalLink size={12} aria-hidden="true" />
                          </a>
                          {plat.connected ? (
                            <button
                              type="button"
                              onClick={() =>
                                void handleDisconnectSocial(plat.platformId)
                              }
                              className="cb-btn cb-btn-sm"
                            >
                              <Unlink size={13} aria-hidden="true" />
                              <span>Disconnect</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={connectingId === plat.platformId}
                              onClick={() =>
                                void handleConnectSocial(plat.platformId)
                              }
                              className="cb-btn cb-btn-emerald cb-btn-sm"
                            >
                              <Link2 size={13} aria-hidden="true" />
                              <span>
                                {connectingId === plat.platformId
                                  ? 'Authorizing…'
                                  : 'Login with Account'}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </Land>

                {/* Website Public Social Links Editor */}
                <Land i={1} className="cb-pane p-5" label="Website social links">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-[15px] font-semibold">
                        Public Website Social Links (Hero & Footer)
                      </h2>
                      <p className="cb-muted text-xs">
                        Edit the handles and profile URLs shown across qeshawy.com.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSocialDraft((prev) => [
                            ...prev,
                            {
                              id: `soc-${Date.now()}`,
                              name: 'New Channel',
                              handle: '@qeshawy',
                              url: 'https://qeshawy.com',
                            },
                          ])
                        }
                        className="cb-btn cb-btn-sm"
                      >
                        <Plus size={14} aria-hidden="true" />
                        <span>Add Link</span>
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => {
                          if (socialDraft.some((s) => !isSafeUrl(s.url))) {
                            toast('All social links must use valid https:// URLs.');
                            return;
                          }
                          void persistSection(
                            'social',
                            { links: socialDraft },
                            'Social Media Links'
                          );
                        }}
                        className="cb-btn cb-btn-emerald cb-btn-sm"
                      >
                        <Save size={14} aria-hidden="true" />
                        <span>{saving ? 'Publishing…' : 'Publish Links'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3">
                    {socialDraft.map((soc, idx) => (
                      <div
                        key={soc.id}
                        className="grid grid-cols-1 gap-2.5 rounded-2xl bg-[var(--cb-surface-2)] p-3.5 sm:grid-cols-[160px_180px_1fr_auto]"
                      >
                        <input
                          className="cb-input h-9 text-xs font-semibold"
                          value={soc.name}
                          onChange={(e) =>
                            setSocialDraft((prev) =>
                              prev.map((s, i) =>
                                i === idx ? { ...s, name: e.target.value } : s
                              )
                            )
                          }
                          placeholder="Platform Name"
                        />
                        <input
                          className="cb-input h-9 text-xs"
                          value={soc.handle}
                          onChange={(e) =>
                            setSocialDraft((prev) =>
                              prev.map((s, i) =>
                                i === idx ? { ...s, handle: e.target.value } : s
                              )
                            )
                          }
                          placeholder="@handle"
                        />
                        <input
                          className="cb-input h-9 text-xs"
                          value={soc.url}
                          onChange={(e) =>
                            setSocialDraft((prev) =>
                              prev.map((s, i) =>
                                i === idx ? { ...s, url: e.target.value } : s
                              )
                            )
                          }
                          placeholder="https://..."
                        />
                        <button
                          type="button"
                          aria-label={`Remove ${soc.name}`}
                          onClick={() =>
                            setSocialDraft((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="cb-btn cb-btn-sm text-[var(--cb-down)]"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </Land>
              </div>
            )}

            {/* ===============================================================
                VIEW 7: WEBSITE GENERAL INFO & SOCIAL PROOF CMS
               =============================================================== */}
            {view === 'site' && (
              <div className="flex flex-col gap-4">
                {siteSubTab === 'general' && (
                  <Land i={0} className="cb-pane p-5" label="Hero and general info">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-[15px] font-semibold">
                          Hero Editorial Copy, Letter & Contact Details
                        </h2>
                        <p className="cb-muted text-xs">
                          Controls the Elias Editorial Hero, self-writing note pad, WhatsApp, and footer contact info.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          void persistSection(
                            'general',
                            generalDraft,
                            'General & Hero Content'
                          )
                        }
                        className="cb-btn cb-btn-emerald"
                      >
                        <Save size={15} aria-hidden="true" />
                        <span>{saving ? 'Publishing…' : 'Publish General Info'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          Hero Top Giant Word (Left / Top)
                        </span>
                        <input
                          className="cb-input font-bold"
                          value={generalDraft.heroFirst}
                          onChange={(e) =>
                            setGeneralDraft((p) => ({
                              ...p,
                              heroFirst: e.target.value,
                            }))
                          }
                        />
                      </label>
                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          Hero Bottom Giant Word
                        </span>
                        <input
                          className="cb-input font-bold"
                          value={generalDraft.heroLast}
                          onChange={(e) =>
                            setGeneralDraft((p) => ({
                              ...p,
                              heroLast: e.target.value,
                            }))
                          }
                        />
                      </label>

                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          Brand Tagline (Arabic)
                        </span>
                        <input
                          dir="rtl"
                          className="cb-input"
                          value={generalDraft.heroTagline}
                          onChange={(e) =>
                            setGeneralDraft((p) => ({
                              ...p,
                              heroTagline: e.target.value,
                            }))
                          }
                        />
                      </label>

                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          Primary CTA Label
                        </span>
                        <input
                          dir="rtl"
                          className="cb-input"
                          value={generalDraft.heroPrimaryCta}
                          onChange={(e) =>
                            setGeneralDraft((p) => ({
                              ...p,
                              heroPrimaryCta: e.target.value,
                            }))
                          }
                        />
                      </label>

                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          Hero Headline Lines (3 lines, one per line)
                        </span>
                        <textarea
                          dir="rtl"
                          rows={3}
                          className="cb-textarea"
                          value={generalDraft.heroHeadlineLines.join('\n')}
                          onChange={(e) =>
                            setGeneralDraft((p) => ({
                              ...p,
                              heroHeadlineLines: e.target.value
                                .split('\n')
                                .filter((l) => l.trim().length > 0),
                            }))
                          }
                        />
                      </label>

                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          Hero Description Paragraph
                        </span>
                        <textarea
                          dir="rtl"
                          rows={3}
                          className="cb-textarea"
                          value={generalDraft.heroDescription}
                          onChange={(e) =>
                            setGeneralDraft((p) => ({
                              ...p,
                              heroDescription: e.target.value,
                            }))
                          }
                        />
                      </label>

                      <label className="grid gap-1 md:col-span-2">
                        <span className="cb-faint text-xs font-semibold">
                          Hero Self-Writing Letter Messages (one note per line)
                        </span>
                        <textarea
                          dir="rtl"
                          rows={4}
                          className="cb-textarea"
                          value={generalDraft.letterMessages.join('\n')}
                          onChange={(e) =>
                            setGeneralDraft((p) => ({
                              ...p,
                              letterMessages: e.target.value
                                .split('\n')
                                .map((l) => l.trim())
                                .filter(Boolean),
                            }))
                          }
                        />
                      </label>

                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          Contact Email
                        </span>
                        <input
                          className="cb-input"
                          value={generalDraft.contactEmail}
                          onChange={(e) =>
                            setGeneralDraft((p) => ({
                              ...p,
                              contactEmail: e.target.value,
                            }))
                          }
                        />
                      </label>
                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          WhatsApp Number
                        </span>
                        <input
                          className="cb-input"
                          value={generalDraft.contactWhatsApp}
                          onChange={(e) =>
                            setGeneralDraft((p) => ({
                              ...p,
                              contactWhatsApp: e.target.value,
                            }))
                          }
                        />
                      </label>
                    </div>
                  </Land>
                )}

                {siteSubTab === 'about' && (
                  <Land i={0} className="cb-pane p-5" label="About and KPIs">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-[15px] font-semibold">
                        About Bio & Verified KPI Strip
                      </h2>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          void persistSection(
                            'general',
                            generalDraft,
                            'About & KPI Metrics'
                          )
                        }
                        className="cb-btn cb-btn-emerald"
                      >
                        <Save size={15} aria-hidden="true" />
                        <span>{saving ? 'Publishing…' : 'Publish About & KPIs'}</span>
                      </button>
                    </div>
                    <div className="grid gap-4">
                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          About Section Headline
                        </span>
                        <input
                          dir="rtl"
                          className="cb-input"
                          value={generalDraft.aboutHeadline}
                          onChange={(e) =>
                            setGeneralDraft((p) => ({
                              ...p,
                              aboutHeadline: e.target.value,
                            }))
                          }
                        />
                      </label>
                      <label className="grid gap-1">
                        <span className="cb-faint text-xs font-semibold">
                          About Executive Bio
                        </span>
                        <textarea
                          dir="rtl"
                          rows={3}
                          className="cb-textarea"
                          value={generalDraft.aboutBio}
                          onChange={(e) =>
                            setGeneralDraft((p) => ({
                              ...p,
                              aboutBio: e.target.value,
                            }))
                          }
                        />
                      </label>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {generalDraft.kpiMetrics.map((kpi, idx) => (
                          <div
                            key={kpi.id}
                            className="grid gap-2 rounded-2xl bg-[var(--cb-surface-2)] p-3.5 shadow-[inset_0_0_0_1px_var(--cb-line)]"
                          >
                            <input
                              type="number"
                              className="cb-input h-9 font-bold"
                              value={kpi.target}
                              onChange={(e) =>
                                setGeneralDraft((p) => ({
                                  ...p,
                                  kpiMetrics: p.kpiMetrics.map((m, i) =>
                                    i === idx
                                      ? { ...m, target: Number(e.target.value) || 0 }
                                      : m
                                  ),
                                }))
                              }
                            />
                            <input
                              dir="rtl"
                              className="cb-input h-9 text-xs"
                              value={kpi.label}
                              onChange={(e) =>
                                setGeneralDraft((p) => ({
                                  ...p,
                                  kpiMetrics: p.kpiMetrics.map((m, i) =>
                                    i === idx ? { ...m, label: e.target.value } : m
                                  ),
                                }))
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </Land>
                )}

                {siteSubTab === 'cases' && (
                  <Land i={0} className="cb-pane p-5" label="Case Studies">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-[15px] font-semibold">
                        Verified Case Studies ({caseStudiesDraft.length})
                      </h2>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setCaseStudiesDraft((prev) => [
                              ...prev,
                              {
                                id: `cs-${Date.now()}`,
                                name: 'اسم العميل أو المؤسس',
                                role: 'رئيس تنفيذي',
                                city: 'الرياض',
                                metric: '+3.8x ROAS',
                                timeframe: 'خلال 60 يوماً',
                                before: 'التحدي قبل تطبيق المنهجية...',
                                outcome: 'النتيجة الموثقة بعد التنفيذ...',
                              },
                            ])
                          }
                          className="cb-btn cb-btn-sm"
                        >
                          <Plus size={14} aria-hidden="true" />
                          <span>Add Case Study</span>
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            void persistSection(
                              'proof',
                              {
                                caseStudies: caseStudiesDraft,
                                testimonials: testimonialsDraft,
                                faqs: faqsDraft,
                              },
                              'Case Studies'
                            )
                          }
                          className="cb-btn cb-btn-emerald cb-btn-sm"
                        >
                          <Save size={14} aria-hidden="true" />
                          <span>Publish Proof</span>
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-3">
                      {caseStudiesDraft.map((cs, idx) => (
                        <div
                          key={cs.id}
                          className="grid gap-2.5 rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]"
                        >
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
                            <input
                              dir="rtl"
                              className="cb-input h-9 text-xs font-bold"
                              value={cs.name}
                              onChange={(e) =>
                                setCaseStudiesDraft((p) =>
                                  p.map((c, i) =>
                                    i === idx ? { ...c, name: e.target.value } : c
                                  )
                                )
                              }
                            />
                            <input
                              dir="rtl"
                              className="cb-input h-9 text-xs"
                              value={cs.city}
                              onChange={(e) =>
                                setCaseStudiesDraft((p) =>
                                  p.map((c, i) =>
                                    i === idx ? { ...c, city: e.target.value } : c
                                  )
                                )
                              }
                            />
                            <input
                              className="cb-input h-9 text-xs font-bold text-[#059669]"
                              value={cs.metric}
                              onChange={(e) =>
                                setCaseStudiesDraft((p) =>
                                  p.map((c, i) =>
                                    i === idx ? { ...c, metric: e.target.value } : c
                                  )
                                )
                              }
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setCaseStudiesDraft((p) =>
                                  p.filter((_, i) => i !== idx)
                                )
                              }
                              className="cb-btn cb-btn-sm text-[var(--cb-down)]"
                            >
                              <Trash2 size={14} aria-hidden="true" /> Remove
                            </button>
                          </div>
                          <textarea
                            dir="rtl"
                            rows={2}
                            className="cb-textarea text-xs"
                            value={cs.outcome}
                            onChange={(e) =>
                              setCaseStudiesDraft((p) =>
                                p.map((c, i) =>
                                  i === idx ? { ...c, outcome: e.target.value } : c
                                )
                              )
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </Land>
                )}

                {siteSubTab === 'testimonials' && (
                  <Land i={0} className="cb-pane p-5" label="Testimonials">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-[15px] font-semibold">
                        Student & Founder Testimonials ({testimonialsDraft.length})
                      </h2>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setTestimonialsDraft((prev) => [
                              ...prev,
                              {
                                id: `t-${Date.now()}`,
                                name: 'اسم المتدرب',
                                role: 'ميديا باير — القاهرة',
                                quote: 'تجربة عملية ممتازة غيرت طريقة قراءتي للأرقام.',
                                rating: 5,
                              },
                            ])
                          }
                          className="cb-btn cb-btn-sm"
                        >
                          <Plus size={14} aria-hidden="true" />
                          <span>Add Testimonial</span>
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            void persistSection(
                              'proof',
                              {
                                caseStudies: caseStudiesDraft,
                                testimonials: testimonialsDraft,
                                faqs: faqsDraft,
                              },
                              'Testimonials'
                            )
                          }
                          className="cb-btn cb-btn-emerald cb-btn-sm"
                        >
                          <Save size={14} aria-hidden="true" />
                          <span>Publish Proof</span>
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-3">
                      {testimonialsDraft.map((item, idx) => (
                        <div
                          key={item.id}
                          className="grid gap-2.5 rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]"
                        >
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_1fr_auto]">
                            <input
                              dir="rtl"
                              className="cb-input h-9 text-xs font-bold"
                              value={item.name}
                              onChange={(e) =>
                                setTestimonialsDraft((p) =>
                                  p.map((t, i) =>
                                    i === idx ? { ...t, name: e.target.value } : t
                                  )
                                )
                              }
                            />
                            <input
                              dir="rtl"
                              className="cb-input h-9 text-xs"
                              value={item.role}
                              onChange={(e) =>
                                setTestimonialsDraft((p) =>
                                  p.map((t, i) =>
                                    i === idx ? { ...t, role: e.target.value } : t
                                  )
                                )
                              }
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setTestimonialsDraft((p) =>
                                  p.filter((_, i) => i !== idx)
                                )
                              }
                              className="cb-btn cb-btn-sm text-[var(--cb-down)]"
                            >
                              <Trash2 size={14} aria-hidden="true" />
                            </button>
                          </div>
                          <textarea
                            dir="rtl"
                            rows={2}
                            className="cb-textarea text-xs"
                            value={item.quote}
                            onChange={(e) =>
                              setTestimonialsDraft((p) =>
                                p.map((t, i) =>
                                  i === idx ? { ...t, quote: e.target.value } : t
                                )
                              )
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </Land>
                )}

                {siteSubTab === 'faqs' && (
                  <Land i={0} className="cb-pane p-5" label="FAQs">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-[15px] font-semibold">
                        Frequently Asked Questions ({faqsDraft.length})
                      </h2>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setFaqsDraft((prev) => [
                              ...prev,
                              {
                                question: 'سؤال شائع جديد؟',
                                answer: 'إجابة واضحة ومباشرة من مختبر القيشاوي.',
                              },
                            ])
                          }
                          className="cb-btn cb-btn-sm"
                        >
                          <Plus size={14} aria-hidden="true" />
                          <span>Add FAQ</span>
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            void persistSection(
                              'proof',
                              {
                                caseStudies: caseStudiesDraft,
                                testimonials: testimonialsDraft,
                                faqs: faqsDraft,
                              },
                              'FAQs'
                            )
                          }
                          className="cb-btn cb-btn-emerald cb-btn-sm"
                        >
                          <Save size={14} aria-hidden="true" />
                          <span>Publish FAQs</span>
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-3">
                      {faqsDraft.map((faq, idx) => (
                        <div
                          key={idx}
                          className="grid gap-2 rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]"
                        >
                          <div className="flex gap-2">
                            <input
                              dir="rtl"
                              className="cb-input h-9 text-xs font-bold"
                              value={faq.question}
                              onChange={(e) =>
                                setFaqsDraft((p) =>
                                  p.map((f, i) =>
                                    i === idx
                                      ? { ...f, question: e.target.value }
                                      : f
                                  )
                                )
                              }
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setFaqsDraft((p) => p.filter((_, i) => i !== idx))
                              }
                              className="cb-btn cb-btn-sm text-[var(--cb-down)]"
                            >
                              <Trash2 size={14} aria-hidden="true" />
                            </button>
                          </div>
                          <textarea
                            dir="rtl"
                            rows={2}
                            className="cb-textarea text-xs"
                            value={faq.answer}
                            onChange={(e) =>
                              setFaqsDraft((p) =>
                                p.map((f, i) =>
                                  i === idx ? { ...f, answer: e.target.value } : f
                                )
                              )
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </Land>
                )}
              </div>
            )}

            {/* ===============================================================
                VIEW 8-STUDIO: ADDITIVE FULL NO-CODE SITE STUDIO
               =============================================================== */}
            {view === 'studio' && (
              <AdminSiteStudioPanel
                content={content}
                isAdmin={isAdmin}
                saving={saving}
                liveCounterConfig={sanitizeLiveCounterConfig(
                  generalDraft.liveCounterConfig ?? DEFAULT_LIVE_COUNTER_CONFIG
                )}
                liveTickDelta={0}
                onUpdateLiveCounter={(next, persist) => {
                  void handleUpdateLiveCounterConfig(next, persist);
                }}
                onPublishNewCourse={(program, paidCourse, persist) => {
                  void handleStudioPublishNewCourse(program, paidCourse, persist);
                }}
                onSaveStudioGeneral={(patch, persist) => {
                  void handleStudioSaveGeneral(patch, persist);
                }}
                onSaveMediaAssets={(patch, persist) => {
                  void handleStudioSaveMedia(patch, persist);
                }}
                onUpdatePaidCourseThumbnail={(courseId, url, persist) => {
                  void handleStudioUpdatePaidCourseThumbnail(courseId, url, persist);
                }}
                onJumpToView={(targetId) => go(targetId as ViewId)}
                onBackToSite={onBackToSite}
              />
            )}

            {/* ===============================================================
                VIEW 8A: DEDICATED BRAND COLOR SCHEME CUSTOMIZER
               =============================================================== */}
            {view === 'colors' && (
              <AdminColorSchemeCustomizer
                palette={normalizeWebsitePalette(generalDraft.sitePalette)}
                theme={theme}
                saving={saving}
                onChangeDraft={handleDraftPaletteChange}
                onApplyPreset={applyWebsitePaletteLive}
                onPublish={applyWebsitePaletteLive}
                onResetDefault={() =>
                  applyWebsitePaletteLive(
                    DEFAULT_WEBSITE_PALETTE,
                    'Qeshawy Cyan Default'
                  )
                }
                onThemeChange={setThemeTo}
              />
            )}

            {/* ===============================================================
                VIEW 8B: CORBEL SETTINGS (Color Scheme, Admin Auth, Reset)
               =============================================================== */}
            {view === 'settings' && (
              <div className="space-y-5">
                <AdminColorSchemeCustomizer
                  palette={normalizeWebsitePalette(generalDraft.sitePalette)}
                  theme={theme}
                  saving={saving}
                  onChangeDraft={handleDraftPaletteChange}
                  onApplyPreset={applyWebsitePaletteLive}
                  onPublish={applyWebsitePaletteLive}
                  onResetDefault={() =>
                    applyWebsitePaletteLive(
                      DEFAULT_WEBSITE_PALETTE,
                      'Qeshawy Cyan Default'
                    )
                  }
                  onThemeChange={setThemeTo}
                />

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Admin Auth & Firestore Sync */}
                <Land i={1} className="cb-pane flex flex-col gap-4 p-5" label="Admin Account">
                  <div>
                    <h2 className="text-[16px] font-bold">
                      Firebase Admin Account & Sync
                    </h2>
                    <p className="cb-muted text-xs">
                      Secured by Firestore RBAC rules. Only authorized Qeshawy admins can write to live site sections.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--cb-surface-2)] p-4">
                    <div>
                      <b className="block text-sm font-semibold">
                        {user ? user.email : 'Not signed in'}
                      </b>
                      <small className="cb-faint text-xs">
                        {isAdmin
                          ? 'Verified Admin — full publish permissions active'
                          : 'Sign in with Google to publish CMS edits'}
                      </small>
                    </div>
                    {user ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await signOut();
                          setPreviewGranted(false);
                          toast('Signed out of Admin session.');
                        }}
                        className="cb-btn cb-btn-sm"
                      >
                        <LogOut size={14} aria-hidden="true" /> Sign Out
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPreviewGranted(false)}
                        className="cb-btn cb-btn-emerald cb-btn-sm"
                      >
                        <LogIn size={14} aria-hidden="true" /> Admin Login
                      </button>
                    )}
                  </div>

                  <div className="grid gap-2">
                    <b className="text-xs font-semibold cb-muted">
                      Reset Individual Sections to Verified Qeshawy Defaults
                    </b>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          'general',
                          'media',
                          'pricing',
                          'courses',
                          'videos',
                          'social',
                          'proof',
                        ] as SiteSectionId[]
                      ).map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={async () => {
                            if (!isAdmin) {
                              toast('Sign in as Admin to reset Firestore sections.');
                              return;
                            }
                            await resetSection(sec);
                            toast(`Reset "${sec}" section to defaults.`);
                          }}
                          className="cb-btn cb-btn-sm"
                        >
                          <RotateCcw size={12} aria-hidden="true" />
                          <span className="capitalize">{sec}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={async () => {
                          await refreshContent();
                          toast('Refreshed live CMS content from Firestore.');
                        }}
                        className="cb-btn cb-btn-ink cb-btn-sm"
                      >
                        <RefreshCw size={12} aria-hidden="true" />
                        <span>Reload Firestore</span>
                      </button>
                    </div>
                  </div>
                </Land>

                {/* Interactive Course Completion Certificate Generator (Admin Issuer & Registry) */}
                <Land
                  i={2}
                  className="cb-pane flex flex-col gap-4 p-5 lg:col-span-2"
                  label="Course Completion Certificate Generator"
                >
                  <CertificateGeneratorWidget
                    mode="admin"
                    onIssued={(record) =>
                      toast(`Issued certificate ${record.serial} for ${record.studentName}.`)
                    }
                  />
                </Land>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* =================================================================
            MOBILE MORE SHEET
           ================================================================= */}
        <AnimatePresence>
          {moreSheet && (
            <>
              <motion.button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMoreSheet(false)}
                className="fixed inset-0 z-[44] bg-[rgba(15,23,42,.35)] backdrop-blur-[2px] lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="All CMS sections"
                className="cb-float fixed inset-x-3 bottom-[calc(max(12px,env(safe-area-inset-bottom))+68px)] z-[45] mx-auto max-w-[380px] rounded-[24px] p-2 lg:hidden"
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.3, ease: BACK }}
              >
                <div className="flex items-center justify-between px-3 py-2">
                  <b className="text-sm font-bold">CMS Sections</b>
                  <button
                    type="button"
                    onClick={() => setMoreSheet(false)}
                    className="cb-muted grid h-8 w-8 place-items-center rounded-full hover:bg-[var(--cb-well)]"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                <div className="grid gap-1">
                  {([...TABS, 'colors', 'settings'] as ViewId[]).map((id) => {
                    const P = PAGES[id];
                    const on = view === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          go(id);
                          setMoreSheet(false);
                        }}
                        className={`flex h-11 items-center gap-3 rounded-[14px] px-3 text-left text-sm font-semibold ${
                          on
                            ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                            : 'hover:bg-[var(--cb-well)]'
                        }`}
                      >
                        <P.icon size={17} aria-hidden="true" />
                        <span>{P.title}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* =================================================================
            CORBEL FLOATING SHEET: COURSE EDITOR
           ================================================================= */}
        <Sheet
          open={editingProgram !== null}
          onClose={() => setEditingProgramIdx(null)}
          title={editingProgram ? editingProgram.englishTitle : 'Edit Course'}
          footer={
            <button
              type="button"
              onClick={() => setEditingProgramIdx(null)}
              className="cb-btn cb-btn-ink"
            >
              <Check size={15} aria-hidden="true" /> Done Editing
            </button>
          }
        >
          {editingProgram && editingProgramIdx !== null && (
            <>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">
                  Course Title (Arabic)
                </span>
                <input
                  dir="rtl"
                  className="cb-input font-semibold"
                  value={editingProgram.title}
                  onChange={(e) =>
                    setProgramsDraft((prev) =>
                      prev.map((p, i) =>
                        i === editingProgramIdx ? { ...p, title: e.target.value } : p
                      )
                    )
                  }
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">
                  English Subtitle
                </span>
                <input
                  className="cb-input"
                  value={editingProgram.englishTitle}
                  onChange={(e) =>
                    setProgramsDraft((prev) =>
                      prev.map((p, i) =>
                        i === editingProgramIdx
                          ? { ...p, englishTitle: e.target.value }
                          : p
                      )
                    )
                  }
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1">
                  <span className="cb-faint text-xs font-semibold">
                    Category
                  </span>
                  <select
                    className="cb-input"
                    value={editingProgram.category}
                    onChange={(e) =>
                      setProgramsDraft((prev) =>
                        prev.map((p, i) =>
                          i === editingProgramIdx
                            ? { ...p, category: e.target.value as Exclude<ProgramCategory, 'all'> }
                            : p
                        )
                      )
                    }
                  >
                    <option value="growth">growth</option>
                    <option value="pmo">pmo</option>
                    <option value="branding">branding</option>
                    <option value="mentorship">mentorship</option>
                  </select>
                </label>
                <label className="grid gap-1">
                  <span className="cb-faint text-xs font-semibold">
                    Duration
                  </span>
                  <input
                    dir="rtl"
                    className="cb-input"
                    value={editingProgram.durationLabel}
                    onChange={(e) =>
                      setProgramsDraft((prev) =>
                        prev.map((p, i) =>
                          i === editingProgramIdx
                            ? { ...p, durationLabel: e.target.value }
                            : p
                        )
                      )
                    }
                  />
                </label>
              </div>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">
                  Summary (Arabic)
                </span>
                <textarea
                  dir="rtl"
                  rows={3}
                  className="cb-textarea"
                  value={editingProgram.summary}
                  onChange={(e) =>
                    setProgramsDraft((prev) =>
                      prev.map((p, i) =>
                        i === editingProgramIdx ? { ...p, summary: e.target.value } : p
                      )
                    )
                  }
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">
                  Outcomes (one per line)
                </span>
                <textarea
                  dir="rtl"
                  rows={4}
                  className="cb-textarea text-xs"
                  value={editingProgram.outcomes.join('\n')}
                  onChange={(e) =>
                    setProgramsDraft((prev) =>
                      prev.map((p, i) =>
                        i === editingProgramIdx
                          ? {
                              ...p,
                              outcomes: e.target.value
                                .split('\n')
                                .map((l) => l.trim())
                                .filter(Boolean),
                            }
                          : p
                      )
                    )
                  }
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">
                  Tools Included (one per line)
                </span>
                <textarea
                  dir="rtl"
                  rows={3}
                  className="cb-textarea text-xs"
                  value={editingProgram.toolsIncluded.join('\n')}
                  onChange={(e) =>
                    setProgramsDraft((prev) =>
                      prev.map((p, i) =>
                        i === editingProgramIdx
                          ? {
                              ...p,
                              toolsIncluded: e.target.value
                                .split('\n')
                                .map((l) => l.trim())
                                .filter(Boolean),
                            }
                          : p
                      )
                    )
                  }
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">
                  CTA Button Label
                </span>
                <input
                  dir="rtl"
                  className="cb-input"
                  value={editingProgram.ctaLabel}
                  onChange={(e) =>
                    setProgramsDraft((prev) =>
                      prev.map((p, i) =>
                        i === editingProgramIdx ? { ...p, ctaLabel: e.target.value } : p
                      )
                    )
                  }
                />
              </label>
            </>
          )}
        </Sheet>

        {/* =================================================================
            CORBEL FLOATING SHEET: HERO 3D PLAYBOOK EDITOR
           ================================================================= */}
        <Sheet
          open={editingPlaybook !== null}
          onClose={() => setEditingPlaybookIdx(null)}
          title={editingPlaybook ? editingPlaybook.title : 'Edit Playbook'}
          footer={
            <button
              type="button"
              onClick={() => setEditingPlaybookIdx(null)}
              className="cb-btn cb-btn-ink"
            >
              <Check size={15} aria-hidden="true" /> Done
            </button>
          }
        >
          {editingPlaybook && editingPlaybookIdx !== null && (
            <>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">
                  Badge Label (Arabic)
                </span>
                <input
                  dir="rtl"
                  className="cb-input"
                  value={editingPlaybook.label}
                  onChange={(e) =>
                    setPlaybooksDraft((prev) =>
                      prev.map((b, i) =>
                        i === editingPlaybookIdx ? { ...b, label: e.target.value } : b
                      )
                    )
                  }
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">Title</span>
                <input
                  className="cb-input font-semibold"
                  value={editingPlaybook.title}
                  onChange={(e) =>
                    setPlaybooksDraft((prev) =>
                      prev.map((b, i) =>
                        i === editingPlaybookIdx ? { ...b, title: e.target.value } : b
                      )
                    )
                  }
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">
                  Chapter Heading (Arabic)
                </span>
                <input
                  dir="rtl"
                  className="cb-input"
                  value={editingPlaybook.chapterTitle}
                  onChange={(e) =>
                    setPlaybooksDraft((prev) =>
                      prev.map((b, i) =>
                        i === editingPlaybookIdx
                          ? { ...b, chapterTitle: e.target.value }
                          : b
                      )
                    )
                  }
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">
                  Inside Spread Excerpt (Arabic)
                </span>
                <textarea
                  dir="rtl"
                  rows={4}
                  className="cb-textarea"
                  value={editingPlaybook.text}
                  onChange={(e) =>
                    setPlaybooksDraft((prev) =>
                      prev.map((b, i) =>
                        i === editingPlaybookIdx ? { ...b, text: e.target.value } : b
                      )
                    )
                  }
                />
              </label>
            </>
          )}
        </Sheet>

        {/* =================================================================
            CORBEL FLOATING SHEET: VIDEO LESSON EDITOR
           ================================================================= */}
        <Sheet
          open={editingLesson !== null}
          onClose={() => setEditingLessonIdx(null)}
          title="Edit Video Lesson"
          footer={
            <button
              type="button"
              onClick={() => setEditingLessonIdx(null)}
              className="cb-btn cb-btn-ink"
            >
              <Check size={15} aria-hidden="true" /> Done
            </button>
          }
        >
          {editingLesson && editingLessonIdx !== null && (
            <>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">
                  Video Title (Arabic)
                </span>
                <input
                  dir="rtl"
                  className="cb-input font-semibold"
                  value={editingLesson.title}
                  onChange={(e) =>
                    setVideosDraft((p) => ({
                      ...p,
                      lessons: p.lessons.map((l, i) =>
                        i === editingLessonIdx ? { ...l, title: e.target.value } : l
                      ),
                    }))
                  }
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1">
                  <span className="cb-faint text-xs font-semibold">Category</span>
                  <input
                    className="cb-input"
                    value={editingLesson.category}
                    onChange={(e) =>
                      setVideosDraft((p) => ({
                        ...p,
                        lessons: p.lessons.map((l, i) =>
                          i === editingLessonIdx
                            ? { ...l, category: e.target.value }
                            : l
                        ),
                      }))
                    }
                  />
                </label>
                <label className="grid gap-1">
                  <span className="cb-faint text-xs font-semibold">Duration</span>
                  <input
                    className="cb-input"
                    value={editingLesson.duration}
                    onChange={(e) =>
                      setVideosDraft((p) => ({
                        ...p,
                        lessons: p.lessons.map((l, i) =>
                          i === editingLessonIdx
                            ? { ...l, duration: e.target.value }
                            : l
                        ),
                      }))
                    }
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1">
                  <span className="cb-faint text-xs font-semibold">
                    Access Tier (Free / Paid VIP)
                  </span>
                  <select
                    className="cb-input"
                    value={editingLesson.accessTier ?? 'free'}
                    onChange={(e) =>
                      setVideosDraft((p) => ({
                        ...p,
                        lessons: p.lessons.map((l, i) =>
                          i === editingLessonIdx
                            ? { ...l, accessTier: e.target.value as VideoAccessTier }
                            : l
                        ),
                      }))
                    }
                  >
                    <option value="free">Free Video (Public)</option>
                    <option value="paid">Paid Video (VIP Locked)</option>
                  </select>
                </label>

                <label className="grid gap-1">
                  <span className="cb-faint text-xs font-semibold">
                    Linked Paid Course
                  </span>
                  <select
                    className="cb-input"
                    value={editingLesson.linkedCourseId ?? ''}
                    onChange={(e) =>
                      setVideosDraft((p) => ({
                        ...p,
                        lessons: p.lessons.map((l, i) =>
                          i === editingLessonIdx
                            ? { ...l, linkedCourseId: e.target.value || undefined }
                            : l
                        ),
                      }))
                    }
                  >
                    <option value="">None</option>
                    {paidCoursesDraft.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">
                  Video URL (YouTube or Uploaded /uploads/...mp4)
                </span>
                <input
                  className="cb-input"
                  value={editingLesson.url}
                  onChange={(e) =>
                    setVideosDraft((p) => ({
                      ...p,
                      lessons: p.lessons.map((l, i) =>
                        i === editingLessonIdx ? { ...l, url: e.target.value } : l
                      ),
                    }))
                  }
                />
              </label>
              {editingLesson.accessTier === 'paid' && (
                <label className="grid gap-1">
                  <span className="cb-faint text-xs font-semibold">
                    Direct Payment Gateway URL (optional https://...)
                  </span>
                  <input
                    className="cb-input"
                    placeholder="https://accept.paymob.com/..."
                    value={editingLesson.paymentUrl ?? ''}
                    onChange={(e) =>
                      setVideosDraft((p) => ({
                        ...p,
                        lessons: p.lessons.map((l, i) =>
                          i === editingLessonIdx
                            ? { ...l, paymentUrl: e.target.value }
                            : l
                        ),
                      }))
                    }
                  />
                </label>
              )}
              <div className="grid gap-2 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] p-3">
                <span className="cb-faint text-xs font-semibold">
                  Thumbnail / Cover Mode
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'custom' as VideoThumbnailMode, label: 'Custom Cover' },
                      { id: 'first-frame' as VideoThumbnailMode, label: 'First Video Frame' },
                      { id: 'none' as VideoThumbnailMode, label: 'No Thumbnail' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setVideosDraft((p) => ({
                          ...p,
                          lessons: p.lessons.map((l, i) =>
                            i === editingLessonIdx
                              ? {
                                  ...l,
                                  thumbnailMode: opt.id,
                                  image: opt.id === 'none' ? '' : l.image,
                                }
                              : l
                          ),
                        }))
                      }
                      className={`cb-btn cb-btn-sm text-xs ${
                        (editingLesson.thumbnailMode ?? 'custom') === opt.id
                          ? 'cb-btn-ink'
                          : ''
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {(editingLesson.thumbnailMode ?? 'custom') === 'custom' && (
                  <div className="grid gap-2">
                    <div className="flex gap-2">
                      <input
                        className="cb-input flex-1 text-xs"
                        placeholder="Thumbnail Image URL"
                        value={editingLesson.image}
                        onChange={(e) =>
                          setVideosDraft((p) => ({
                            ...p,
                            lessons: p.lessons.map((l, i) =>
                              i === editingLessonIdx
                                ? { ...l, image: e.target.value, thumbnailMode: 'custom' }
                                : l
                            ),
                          }))
                        }
                      />
                      <label className="cb-btn cb-btn-sm shrink-0 cursor-pointer">
                        <UploadCloud size={13} aria-hidden="true" />
                        <span>{uploadingDrawerThumb ? '…' : 'Upload Cover'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (!f) return;
                            setUploadingDrawerThumb(true);
                            try {
                              const url = await uploadImageAssetFile(f);
                              setVideosDraft((p) => ({
                                ...p,
                                lessons: p.lessons.map((l, i) =>
                                  i === editingLessonIdx
                                    ? { ...l, image: url, thumbnailMode: 'custom' }
                                    : l
                                ),
                              }));
                              toast('Custom cover uploaded!');
                            } catch (err) {
                              toast(
                                err instanceof Error
                                  ? err.message
                                  : 'Cover upload failed.'
                              );
                            } finally {
                              setUploadingDrawerThumb(false);
                            }
                          }}
                        />
                      </label>
                    </div>
                    <select
                      aria-label="Thumbnail framing position"
                      className="cb-input text-xs"
                      value={editingLesson.thumbnailPosition ?? 'center'}
                      onChange={(e) =>
                        setVideosDraft((p) => ({
                          ...p,
                          lessons: p.lessons.map((l, i) =>
                            i === editingLessonIdx
                              ? {
                                  ...l,
                                  thumbnailPosition: e.target
                                    .value as VideoThumbnailPosition,
                                }
                              : l
                          ),
                        }))
                      }
                    >
                      <option value="center">Framing: Center</option>
                      <option value="top">Framing: Top</option>
                      <option value="bottom">Framing: Bottom</option>
                    </select>
                  </div>
                )}
              </div>
              <label className="grid gap-1">
                <span className="cb-faint text-xs font-semibold">Summary</span>
                <textarea
                  dir="rtl"
                  rows={3}
                  className="cb-textarea"
                  value={editingLesson.summary}
                  onChange={(e) =>
                    setVideosDraft((p) => ({
                      ...p,
                      lessons: p.lessons.map((l, i) =>
                        i === editingLessonIdx ? { ...l, summary: e.target.value } : l
                      ),
                    }))
                  }
                />
              </label>
            </>
          )}
        </Sheet>

        {/* FIRST-TIME ADMIN GUIDED ONBOARDING TOUR */}
        <AdminOnboardingTour
          open={tourOpen}
          stepIndex={tourStep}
          onStepChange={setTourStep}
          onSkip={handleCompleteOrSkipTour}
          onFinish={handleCompleteOrSkipTour}
          onNavigateView={(targetView) => {
            if (targetView in PAGES) {
              go(targetView as ViewId);
            }
          }}
        />

        {/* EXECUTIVE ANALYTICS PDF REPORT MODAL */}
        <AnalyticsReportModal
          open={pdfModalOpen}
          onClose={() => setPdfModalOpen(false)}
          snapshot={liveAnalyticsSnapshot}
          theme={theme}
          scope={scope}
          onScopeChange={setScope}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          yearKey={audienceYear}
          onYearChange={setAudienceYear}
          currentYear={YEAR}
          onNotify={toast}
        />

        {/* TOASTS */}
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-20 right-5 z-[80] flex flex-col items-end gap-2 lg:bottom-6"
        >
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                className="cb-tip rounded-full px-4 py-2.5 text-xs font-semibold"
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.3, ease: BACK }}
              >
                {t.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
