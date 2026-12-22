import React from 'react';
import { Globe2, LocateFixed } from 'lucide-react';
import { CURRENCIES, type CurrencyCode } from '../lib/pricing';
import type { PricingSectionData } from '../lib/siteContent';
import {
  REGIONAL_CURRENCY_META,
  REGIONAL_CURRENCY_ORDER,
  convertAmountAcrossCurrencies,
  detectRegionalCurrencyFromTimezone,
  formatExchangeRateLabel,
} from '../lib/currencyConverter';

interface RegionalCurrencyBarProps {
  currency: CurrencyCode;
  rates: PricingSectionData['rates'];
  onChange: (next: CurrencyCode) => void;
  variant?: 'section' | 'modal';
  referenceUsd?: number;
  ariaLabel?: string;
}

export function RegionalCurrencyBar({
  currency,
  rates,
  onChange,
  variant = 'section',
  referenceUsd,
  ariaLabel = 'تحويل العملة الإقليمي الفوري',
}: RegionalCurrencyBarProps) {
  const activeMeta = REGIONAL_CURRENCY_META[currency];
  const rateText = formatExchangeRateLabel(currency, rates);

  const handleAutoDetect = () => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      onChange(detectRegionalCurrencyFromTimezone(tz));
    } catch {
      onChange('USD');
    }
  };

  const breakdown =
    typeof referenceUsd === 'number' && referenceUsd > 0
      ? convertAmountAcrossCurrencies(referenceUsd, rates)
      : null;

  if (variant === 'modal') {
    return (
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label={ariaLabel}
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1"
          >
            {REGIONAL_CURRENCY_ORDER.map((code) => {
              const active = currency === code;
              const meta = REGIONAL_CURRENCY_META[code];
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={active}
                  data-testid={`modal-currency-${code}`}
                  onClick={() => onChange(code)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F172A] text-[#F8FAFC] dark:bg-[#F8FAFC] dark:text-[#0F172A]'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  <span dir="ltr" className="font-mono-num">
                    {code}
                  </span>{' '}
                  <span className="text-[10.5px] opacity-80">{meta.hubCity}</span>
                </button>
              );
            })}
          </div>
          <span
            dir="ltr"
            data-testid="modal-exchange-rate"
            className="font-mono-num text-[11px] font-medium text-[#475569] dark:text-slate-400"
          >
            {rateText}
          </span>
        </div>

        {breakdown && (
          <div
            data-testid="modal-currency-breakdown"
            className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
          >
            {breakdown.map((item) => {
              const isCurrent = item.code === currency;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChange(item.code)}
                  className={`flex flex-col items-start rounded-xl border px-2.5 py-1.5 text-right transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[#0F172A] dark:border-[#F8FAFC] bg-white dark:bg-slate-800/90'
                      : 'border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span className="text-[10px] font-medium text-[#64748B] dark:text-slate-400">
                    {item.hubCity} · {item.code}
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono-num tabular-nums text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    {item.formatted}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      data-testid="regional-currency-bar"
      className="flex flex-col items-start gap-2 md:items-end"
    >
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label={ariaLabel}
          className="inline-flex w-fit flex-wrap items-center gap-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 p-1"
        >
          {REGIONAL_CURRENCY_ORDER.map((code) => {
            const cur = CURRENCIES[code];
            const meta = REGIONAL_CURRENCY_META[code];
            const active = currency === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onChange(code)}
                aria-pressed={active}
                aria-label={`${cur.arabicLabel} (${cur.code}) - ${meta.hubCity}`}
                data-testid={`currency-btn-${code}`}
                className={`whitespace-nowrap shrink-0 rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                  active
                    ? 'bg-[#0F172A] text-[#F8FAFC] shadow-xs dark:bg-[#F8FAFC] dark:text-[#0F172A]'
                    : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                <span dir="ltr" className="font-mono-num font-bold">
                  {cur.code}
                </span>{' '}
                <span>{cur.shortLabel}</span>
                <span className="mr-1 hidden text-[10.5px] opacity-75 sm:inline">
                  · {meta.hubCity}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleAutoDetect}
          title="تحديد العملة تلقائياً حسب منطقتك الزمنية"
          className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-[#475569] dark:text-slate-300 transition-colors hover:border-[#0F172A] hover:text-[#0F172A] dark:hover:border-slate-400 dark:hover:text-white cursor-pointer"
        >
          <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
          <span>منطقتي</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-[#475569] dark:text-slate-400">
        <span className="inline-flex items-center gap-1 font-medium text-[#0F172A] dark:text-slate-200">
          <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span dir="ltr" className="font-mono-num">
            {rateText}
          </span>
        </span>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
          ·
        </span>
        <span dir="ltr" className="font-mono-num text-[11px]">
          {activeMeta.gatewaySummary}
        </span>
      </div>
    </div>
  );
}
