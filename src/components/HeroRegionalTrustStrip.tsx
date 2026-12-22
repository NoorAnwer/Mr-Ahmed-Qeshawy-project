import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownLeft, BadgeCheck, Clock, MapPin } from 'lucide-react';
import {
  HERO_REGIONAL_TRUST_CITIES,
  computeHeroRegionalCitySnapshot,
  type HeroRegionalCityBadge,
} from '../lib/trustBadges';
import { trackEvent } from '../lib/tracking';

const TRUST_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeroRegionalTrustStrip() {
  const prefersReducedMotion = useReducedMotion();
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSelectCity = (city: HeroRegionalCityBadge) => {
    trackEvent('ViewContent', {
      hero_trust_city: city.id,
      trust_badge_code: city.code,
    });
    window.dispatchEvent(
      new CustomEvent('qeshawy:select-trust-city', { detail: city.id })
    );
    const target = document.getElementById('trust-badges');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <motion.div
      id="hero-regional-trust"
      data-testid="hero-regional-trust"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.48, ease: TRUST_EASE }}
      className="mt-8"
      aria-label="أوسمة الثقة الإقليمية المباشرة في القاهرة والرياض ودبي"
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#059669] dark:text-emerald-400">
          <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>اعتمادات إقليمية موثّقة ومكاتب استشارية مباشرة · القاهرة · الرياض · دبي</span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#475569] dark:text-slate-400">
          <Clock className="h-3.5 w-3.5 text-[#0284C7] dark:text-sky-400" aria-hidden="true" />
          <span>توقيت الأسواق لحظياً</span>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {HERO_REGIONAL_TRUST_CITIES.map((city, idx) => {
          const snapshot = computeHeroRegionalCitySnapshot(city, now);
          const isSky = city.accent === 'sky';

          return (
            <motion.button
              key={city.id}
              type="button"
              data-testid={`hero-trust-${city.id}`}
              onClick={() => handleSelectCity(city)}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              whileHover={
                prefersReducedMotion
                  ? undefined
                  : {
                      y: -6,
                      scale: 1.028,
                      transition: { type: 'spring', stiffness: 320, damping: 22 },
                    }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.52,
                delay: prefersReducedMotion ? 0 : idx * 0.09,
                ease: TRUST_EASE,
              }}
              className={`group relative flex h-full w-full flex-col justify-between rounded-2xl border p-5 text-right transition-shadow duration-300 cursor-pointer hover:z-10 hover:shadow-[0_22px_40px_-18px_rgba(15,23,42,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                isSky
                  ? 'border-sky-200/80 bg-gradient-to-bl from-sky-50/60 via-white to-white hover:border-sky-400/70 dark:border-sky-500/25 dark:from-sky-950/35 dark:via-[#111C31] dark:to-[#111C31] dark:hover:border-sky-400/60'
                  : 'border-emerald-200/80 bg-gradient-to-bl from-emerald-50/60 via-white to-white hover:border-[#10B981]/70 dark:border-emerald-500/25 dark:from-emerald-950/35 dark:via-[#111C31] dark:to-[#111C31] dark:hover:border-emerald-400/60'
              }`}
            >
              {/* Top Row: City + Live Local Clock */}
              <div className="flex w-full items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110 ${
                      isSky
                        ? 'border-sky-200 bg-sky-50 text-[#0284C7] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300'
                        : 'border-emerald-200 bg-emerald-50 text-[#059669] dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                    }`}
                  >
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-base font-bold text-[#0F172A] dark:text-white">
                        {city.cityAr}
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono-num text-[10px] font-semibold text-[#64748B] dark:text-slate-400"
                      >
                        {city.currency}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#475569] dark:text-slate-400">
                      {city.countryAr} ·{' '}
                      <bdi dir="ltr" className="font-mono-num font-medium">
                        {city.code}
                      </bdi>
                    </p>
                  </div>
                </div>

                {/* Verified Live Wall-Clock */}
                <div className="text-left">
                  <span
                    dir="ltr"
                    data-testid={`hero-trust-clock-${city.id}`}
                    className="font-mono-num block text-sm font-bold leading-none text-[#0F172A] dark:text-white"
                  >
                    {snapshot.timeText}
                  </span>
                  <span
                    className={`mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-semibold ${
                      snapshot.isBusinessHours
                        ? 'text-[#059669] dark:text-emerald-400'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      {snapshot.isBusinessHours && (
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      )}
                      <span
                        className={`relative inline-flex h-2 w-2 rounded-full ${
                          snapshot.isBusinessHours
                            ? 'bg-[#10B981]'
                            : 'bg-slate-400 dark:bg-slate-500'
                        }`}
                      />
                    </span>
                    <span>{snapshot.isBusinessHours ? 'مباشر' : 'متاح'}</span>
                  </span>
                </div>
              </div>

              {/* Middle Row: Verified Metric + Credential */}
              <div className="mt-4 flex items-end justify-between gap-3 border-t border-slate-200/70 pt-3.5 dark:border-slate-700/60">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#0F172A] dark:text-slate-100">
                    {city.credentialTitle}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[#475569] dark:text-slate-400">
                    {city.marketFocus}
                  </p>
                </div>
                <div className="shrink-0 text-left">
                  <span
                    dir="ltr"
                    className={`font-mono-num block text-lg font-extrabold leading-none transition-transform duration-300 group-hover:scale-105 ${
                      isSky
                        ? 'text-[#0284C7] dark:text-sky-400'
                        : 'text-[#059669] dark:text-emerald-400'
                    }`}
                  >
                    {city.metricValue}
                  </span>
                  <span className="mt-1 block text-[10px] font-medium text-[#475569] dark:text-slate-400">
                    {city.metricLabel}
                  </span>
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="mt-3 flex w-full items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 font-medium text-[#475569] dark:text-slate-300">
                  <BadgeCheck
                    className={`h-3.5 w-3.5 ${
                      isSky
                        ? 'text-[#0284C7] dark:text-sky-400'
                        : 'text-[#059669] dark:text-emerald-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{snapshot.statusLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#475569] transition-colors group-hover:text-[#0F172A] dark:text-slate-400 dark:group-hover:text-emerald-400">
                  <span>اعتمادات السوق</span>
                  <ArrowDownLeft
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
