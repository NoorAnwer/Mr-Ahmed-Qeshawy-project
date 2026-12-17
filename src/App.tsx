import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroAndKpi } from './components/HeroAndKpi';
import { UspAndPrograms } from './components/UspAndPrograms';
import { AnalyticsAndProcess } from './components/AnalyticsAndProcess';
import { ProofAndTimeline } from './components/ProofAndTimeline';
import { PricingFaqFooter } from './components/PricingFaqFooter';
import {
  CheckoutModal,
  ConsultModal,
  LoginModal,
  VslModal,
} from './components/Modals';
import {
  AUDIENCE_SEGMENTS,
  AudienceSegment,
  AudienceSegmentId,
  ProgramCategory,
  ProgramItem,
} from './lib/data';
import { AdvancedTierId, CheckoutPlan, CurrencyCode } from './lib/pricing';
import { captureUtmParams, trackEvent } from './lib/tracking';

export default function App() {
  const [selectedSegment, setSelectedSegment] =
    useState<AudienceSegmentId>('mediabuyer');
  const [activeCategory, setActiveCategory] = useState<ProgramCategory>('all');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [advancedTier, setAdvancedTier] = useState<AdvancedTierId>('cohort');

  const [checkoutPlanId, setCheckoutPlanId] = useState<
    CheckoutPlan['id'] | null
  >(null);
  const [consultService, setConsultService] = useState<string | null>(null);
  const [vslOpen, setVslOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    const utm = captureUtmParams();
    trackEvent('ViewContent', {
      page: 'qeshawy_growth_lab_home',
      has_utm: Object.keys(utm).length > 0,
    });
  }, []);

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

  const scrollToPricing = () => {
    const el = document.getElementById('pricing');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        onStartCourse={() => setCheckoutPlanId('advanced-cohort')}
        onOpenLogin={() => setLoginOpen(true)}
      />

      <main>
        <HeroAndKpi
          selectedSegment={selectedSegment}
          onSelectSegment={handleSelectSegment}
          onOpenAdvancedCheckout={() => setCheckoutPlanId('advanced-cohort')}
          onOpenStarterCheckout={() => setCheckoutPlanId('starter-toolkit')}
          onOpenConsult={(srv) => setConsultService(srv)}
          onOpenVslModal={() => setVslOpen(true)}
        />

        <UspAndPrograms
          activeCategory={activeCategory}
          recommendedProgramId={currentSegmentObj.recommendedProgramId}
          onCategoryChange={setActiveCategory}
          onProgramAction={handleProgramAction}
        />

        <AnalyticsAndProcess />

        <ProofAndTimeline />

        <PricingFaqFooter
          currency={currency}
          onCurrencyChange={setCurrency}
          advancedTier={advancedTier}
          onAdvancedTierChange={setAdvancedTier}
          onOpenCheckout={(planId) => setCheckoutPlanId(planId)}
          onOpenConsult={(srv) => setConsultService(srv)}
        />
      </main>

      {/* Modals */}
      <CheckoutModal
        planId={checkoutPlanId}
        currency={currency}
        onCurrencyChange={setCurrency}
        onClose={() => setCheckoutPlanId(null)}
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

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onGoToPricing={scrollToPricing}
      />
    </div>
  );
}
