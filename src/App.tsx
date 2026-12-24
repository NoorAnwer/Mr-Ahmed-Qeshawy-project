import React, { useCallback, useEffect, useState } from 'react';
import { ProfilePage } from './pages/ProfilePage';
import { CoursesPage } from './pages/CoursesPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { LabToolTab } from './components/InteractiveToolsWorkbench';
import {
  CheckoutModal,
  ConsultModal,
  VslModal,
} from './components/Modals';
import { StudentDashboardModal } from './components/StudentDashboardModal';
import { CorbelAdminDashboard } from './components/CorbelAdminDashboard';
import { ThemeSwitchButton } from './components/ThemeSwitchButton';
import { SeoStructuredData } from './components/SeoStructuredData';
import { Navbar } from './components/Navbar';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { useSynchronizedScrollProgress } from './hooks/useSynchronizedScrollProgress';
import {
  AppErrorBoundary,
  SiteContentProvider,
} from './context/SiteContentContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import {
  AUDIENCE_SEGMENTS,
  AudienceSegment,
  AudienceSegmentId,
  ProgramCategory,
  ProgramItem,
} from './lib/data';
import { AdvancedTierId, CheckoutPlan, CurrencyCode } from './lib/pricing';
import {
  loadPersistedCurrency,
  persistSelectedCurrency,
} from './lib/currencyConverter';
import { captureAffiliateAndTraffic, captureUtmParams, trackEvent } from './lib/tracking';
import {
  SiteTheme,
  applySiteThemeToDocument,
  detectInitialBrowserTheme,
  persistSiteTheme,
  toggleSiteTheme,
} from './lib/themeMode';
import {
  parseRouteTarget,
  resolvePublicPage,
  type PublicRoutePath,
} from './lib/publicRoutes';
import {
  loadStudentPortalState,
  unlockCoursesAfterPayment,
  type CheckoutPlanTargetId,
} from './lib/studentPortal';

function isAdminPath(pathname?: string): boolean {
  if (typeof window === 'undefined') return false;
  const p = pathname ?? window.location.pathname;
  return p.startsWith('/admin');
}

function isStudentPath(pathname?: string): boolean {
  if (typeof window === 'undefined') return false;
  const p = (pathname ?? window.location.pathname).toLowerCase();
  return p === '/student' || p.startsWith('/student/');
}

function getInitialPathname(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname || '/';
}

function QeshawyAppShell() {
  const { dir } = useLanguage();
  const [currentPathname, setCurrentPathname] = useState<string>(() =>
    getInitialPathname()
  );
  const onAdminRoute = isAdminPath(currentPathname);
  const onStudentRoute = isStudentPath(currentPathname);
  const activePublicPage = resolvePublicPage(currentPathname);
  const activePublicPath: PublicRoutePath =
    activePublicPage === 'about' ? '/about' : '/';

  const [siteTheme, setSiteTheme] = useState<SiteTheme>(() =>
    detectInitialBrowserTheme()
  );
  const [selectedSegment, setSelectedSegment] =
    useState<AudienceSegmentId>('mediabuyer');
  const [activeCategory, setActiveCategory] = useState<ProgramCategory>('all');
  const [currency, setCurrencyState] = useState<CurrencyCode>(
    () => loadPersistedCurrency() ?? 'USD'
  );
  const [advancedTier, setAdvancedTier] = useState<AdvancedTierId>('cohort');

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    persistSelectedCurrency(next);
  }, []);
  const [activeToolTab, setActiveToolTab] = useState<LabToolTab>('calculator');

  const [checkoutPlanId, setCheckoutPlanId] = useState<
    CheckoutPlan['id'] | null
  >(null);
  const [checkoutPaidCourseContext, setCheckoutPaidCourseContext] = useState<{
    paidCourseId: string;
    title: string;
  } | null>(null);
  const [focusedStudentCourseId, setFocusedStudentCourseId] = useState<string | null>(
    null
  );
  const [consultService, setConsultService] = useState<string | null>(null);
  const [vslOpen, setVslOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    applySiteThemeToDocument(siteTheme);
  }, [siteTheme]);

  const handleSetSiteTheme = useCallback((next: SiteTheme) => {
    setSiteTheme(next);
    persistSiteTheme(next);
    applySiteThemeToDocument(next);
  }, []);

  const handleToggleSiteTheme = useCallback(() => {
    setSiteTheme((current) => {
      const next = toggleSiteTheme(current);
      persistSiteTheme(next);
      applySiteThemeToDocument(next);
      trackEvent('ThemeSwitch', { theme: next });
      return next;
    });
  }, []);

  const scrollToHash = useCallback((hash: string) => {
    if (typeof window === 'undefined') return;
    const id = hash.replace(/^#/, '').trim();
    if (!id) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    let attempts = 0;
    const tryScroll = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      attempts += 1;
      if (attempts < 20) {
        window.requestAnimationFrame(tryScroll);
      }
    };
    window.requestAnimationFrame(tryScroll);
  }, []);

  const navigateTo = useCallback(
    (href: string) => {
      const trimmed = (href || '/').trim();

      // Hash-only navigation on current public page
      if (trimmed.startsWith('#')) {
        scrollToHash(trimmed);
        return;
      }

      // Preserve Admin route navigation when invoked from AdminDashboard itself
      if (trimmed === '/admin' || trimmed.startsWith('/admin/')) {
        if (typeof window !== 'undefined' && window.location.pathname !== '/admin') {
          window.history.pushState({}, '', '/admin');
        }
        setCurrentPathname('/admin');
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      // Dedicated Student Profile Dashboard route (/student)
      if (trimmed === '/student' || trimmed.startsWith('/student/')) {
        if (typeof window !== 'undefined' && window.location.pathname !== '/student') {
          window.history.pushState({}, '', '/student');
        }
        setCurrentPathname('/student');
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      const target = parseRouteTarget(trimmed);
      const nextUrl = target.hash ? `${target.path}#${target.hash}` : target.path;

      if (typeof window !== 'undefined') {
        const currentUrl = window.location.pathname + window.location.hash;
        if (currentUrl !== nextUrl) {
          window.history.pushState({}, '', nextUrl);
        }
      }

      setCurrentPathname(target.path);

      if (target.hash) {
        // First snap to top on cross-page switch so smooth hash scroll always lands accurately
        window.requestAnimationFrame(() => scrollToHash(target.hash!));
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [scrollToHash]
  );

  useEffect(() => {
    const onPop = () => {
      setCurrentPathname(getInitialPathname());
      if (window.location.hash) {
        scrollToHash(window.location.hash);
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [scrollToHash]);

  // Honor initial hash on direct entry (e.g. /courses#pricing)
  useEffect(() => {
    if (!onAdminRoute && typeof window !== 'undefined' && window.location.hash) {
      scrollToHash(window.location.hash);
    }
  }, [onAdminRoute, scrollToHash]);

  // Both public pages (/ Courses Hub and /about Eng. Ahmed Qeshawy) use full top-to-Footer scroll sync
  // so the sticky Navbar and 3px progress bar stay consistently docked from top to Footer.
  const scrollSync = useSynchronizedScrollProgress({
    pathname: activePublicPage === 'about' ? '/about' : '/courses',
    heroSelector: '#qeshawy-main-content',
    footerSelector: 'footer[data-testid="ridgeline-dither-footer"], footer',
  });

  useEffect(() => {
    const utm = captureUtmParams();
    const { channel, referral } = captureAffiliateAndTraffic();
    trackEvent('ViewContent', {
      page: onAdminRoute
        ? 'qeshawy_admin_dashboard'
        : activePublicPage === 'about'
          ? 'qeshawy_about_ahmed'
          : 'qeshawy_courses_hub',
      has_utm: Object.keys(utm).length > 0,
      traffic_channel: channel,
      has_affiliate_ref: Boolean(referral?.marketerSlug),
    });
  }, [onAdminRoute, activePublicPage]);

  // Auto-unlock course when returning from external payment gateway (?paid_course=... or ?payment_status=success)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paidCourse = params.get('paid_course')?.trim();
    const paymentStatus = params.get('payment_status')?.trim().toLowerCase();
    const planParam = params.get('plan')?.trim() as CheckoutPlanTargetId | undefined;
    const hasValidPlan =
      planParam === 'starter-toolkit' ||
      planParam === 'advanced-self' ||
      planParam === 'advanced-cohort';

    if (paidCourse || (paymentStatus === 'success' && hasValidPlan)) {
      const unlockRes = unlockCoursesAfterPayment(loadStudentPortalState(), {
        paidCourseId: paidCourse || undefined,
        planId: hasValidPlan ? planParam : undefined,
        linkedCheckoutPlanId: hasValidPlan ? planParam : undefined,
        orderId: params.get('order_id')?.trim() || undefined,
      });
      setFocusedStudentCourseId(unlockRes.primaryCourseId);
      params.delete('paid_course');
      params.delete('payment_status');
      params.delete('plan');
      params.delete('order_id');
      const nextSearch = params.toString();
      const nextUrl = `/student${nextSearch ? `?${nextSearch}` : ''}`;
      window.history.replaceState({}, '', nextUrl);
      setCurrentPathname('/student');
    }
  }, []);

  const handleClearFocusedCourse = useCallback(() => {
    setFocusedStudentCourseId(null);
  }, []);

  if (onAdminRoute) {
    return (
      <CorbelAdminDashboard
        theme={siteTheme}
        onThemeChange={handleSetSiteTheme}
        onBackToSite={() => navigateTo('/')}
      />
    );
  }

  if (onStudentRoute) {
    return (
      <>
        <StudentProfilePage
          siteTheme={siteTheme}
          onToggleTheme={handleToggleSiteTheme}
          onBackToSite={() => navigateTo('/')}
          onOpenCheckout={(planId) => {
            setCheckoutPaidCourseContext(null);
            setCheckoutPlanId(planId);
          }}
          initialFocusedCourseId={focusedStudentCourseId}
          onClearFocusedCourse={handleClearFocusedCourse}
        />
        <CheckoutModal
          planId={checkoutPlanId}
          currency={currency}
          onCurrencyChange={setCurrency}
          paidCourseContext={checkoutPaidCourseContext}
          onEnterUnlockedCourses={(primaryId) => {
            setFocusedStudentCourseId(primaryId || 'growth-masterclass');
            navigateTo('/student');
          }}
          onClose={() => {
            setCheckoutPlanId(null);
            setCheckoutPaidCourseContext(null);
          }}
        />
      </>
    );
  }

  const currentSegmentObj =
    AUDIENCE_SEGMENTS.find((s) => s.id === selectedSegment) ??
    AUDIENCE_SEGMENTS[0];

  const handleSelectSegment = (segment: AudienceSegment) => {
    setSelectedSegment(segment.id);
    setActiveCategory(segment.recommendedCategory);
    trackEvent('SegmentSelect', {
      segment_id: segment.id,
      recommended_program: segment.recommendedProgramId,
    });
  };

  const handleProgramAction = (program: ProgramItem) => {
    if (program.ctaAction === 'checkout-cohort') {
      setAdvancedTier('cohort');
      setCheckoutPlanId('advanced-cohort');
    } else if (program.ctaAction === 'checkout-self') {
      setAdvancedTier('self-paced');
      setCheckoutPlanId('advanced-self');
    } else {
      setConsultService(program.consultServiceName || 'تأسيس PMO');
    }
  };

  const handleLaunchTool = (tab: LabToolTab) => {
    setActiveToolTab(tab);
    if (activePublicPage !== 'courses') {
      navigateTo('/#tools-lab');
      return;
    }
    const el = document.getElementById('tools-lab');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleGoToPricing = () => {
    if (activePublicPage === 'courses') {
      const el = document.getElementById('pricing');
      el?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigateTo('/#pricing');
  };

  return (
    <div
      dir={dir}
      data-btt-visible={scrollSync.backToTopVisible ? 'true' : 'false'}
      className="qeshawy-site min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#090F1D] dark:text-[#F8FAFC] transition-colors duration-300"
    >
      <SeoStructuredData currency={currency} />
      <Navbar
        currentPath={activePublicPath}
        onNavigate={navigateTo}
        visible={scrollSync.navbarVisible}
        progress={scrollSync.smoothProgress}
        progressPercent={scrollSync.progressPercent}
        isComplete={scrollSync.isComplete}
      />

      {activePublicPage === 'about' ? (
        <ProfilePage
          currency={currency}
          selectedSegment={selectedSegment}
          siteTheme={siteTheme}
          onToggleTheme={handleToggleSiteTheme}
          onSelectSegment={handleSelectSegment}
          onOpenCheckout={(planId) => setCheckoutPlanId(planId)}
          onOpenConsult={(srv) => setConsultService(srv)}
          onOpenVslModal={() => setVslOpen(true)}
          onOpenLogin={() => setLoginOpen(true)}
          onNavigate={navigateTo}
        />
      ) : (
        <CoursesPage
          currency={currency}
          onCurrencyChange={setCurrency}
          activeCategory={activeCategory}
          recommendedProgramId={currentSegmentObj.recommendedProgramId}
          onCategoryChange={setActiveCategory}
          onProgramAction={handleProgramAction}
          activeToolTab={activeToolTab}
          onToolTabChange={setActiveToolTab}
          onLaunchTool={handleLaunchTool}
          advancedTier={advancedTier}
          onAdvancedTierChange={setAdvancedTier}
          siteTheme={siteTheme}
          onOpenCheckout={(planId, paidCtx) => {
            setCheckoutPaidCourseContext(paidCtx ?? null);
            setCheckoutPlanId(planId);
          }}
          onOpenConsult={(srv) => setConsultService(srv)}
          onOpenLogin={() => setLoginOpen(true)}
          onNavigate={navigateTo}
        />
      )}

      {/* Circular Progress Back-to-Top Button (bottom-left RTL corner, synced with Navbar bar) */}
      <ScrollToTopButton
        progress={scrollSync.smoothProgress}
        visible={scrollSync.backToTopVisible}
        isComplete={scrollSync.isComplete}
        progressPercent={scrollSync.progressPercent}
        onClick={scrollSync.scrollToTop}
      />

      {/* Floating Quick Dark/Light Switch (bottom-right, opposite WhatsApp CTA) */}
      <ThemeSwitchButton
        variant="floating"
        theme={siteTheme}
        onToggle={handleToggleSiteTheme}
      />

      {/* Modals */}
      <CheckoutModal
        planId={checkoutPlanId}
        currency={currency}
        onCurrencyChange={setCurrency}
        paidCourseContext={checkoutPaidCourseContext}
        onEnterUnlockedCourses={(primaryId) => {
          setFocusedStudentCourseId(primaryId || 'growth-masterclass');
          navigateTo('/student');
        }}
        onClose={() => {
          setCheckoutPlanId(null);
          setCheckoutPaidCourseContext(null);
        }}
      />

      <ConsultModal
        initialService={consultService}
        onClose={() => setConsultService(null)}
      />

      <VslModal
        open={vslOpen}
        onClose={() => setVslOpen(false)}
        onStartCourse={() => setCheckoutPlanId('advanced-cohort')}
      />

      {/* Intentionally omits onOpenAdmin so no Admin link renders on public pages */}
      <StudentDashboardModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onGoToPricing={handleGoToPricing}
        onOpenFullProfile={() => {
          setLoginOpen(false);
          navigateTo('/student');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <LanguageProvider>
        <SiteContentProvider>
          <QeshawyAppShell />
        </SiteContentProvider>
      </LanguageProvider>
    </AppErrorBoundary>
  );
}
