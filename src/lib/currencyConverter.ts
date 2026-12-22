import {
  CURRENCIES,
  CURRENCY_LIST,
  PAYMENT_METHODS,
  type CurrencyCode,
  type PaymentMethodId,
} from './pricing';
import {
  convertDynamicPrice,
  formatDynamicPrice,
  formatDynamicPriceParts,
  type PricingSectionData,
} from './siteContent';

export interface RegionalCurrencyMeta {
  code: CurrencyCode;
  hubCity: string;
  countryLabel: string;
  marketTag: string;
  defaultPaymentMethod: PaymentMethodId;
  recommendedPaymentMethods: PaymentMethodId[];
  installmentEligible: boolean;
  installmentProvider?: string;
  installmentParts: number;
  gatewaySummary: string;
}

export const REGIONAL_CURRENCY_META: Record<CurrencyCode, RegionalCurrencyMeta> = {
  EGP: {
    code: 'EGP',
    hubCity: 'القاهرة',
    countryLabel: 'مصر',
    marketTag: 'EG',
    defaultPaymentMethod: 'instapay',
    recommendedPaymentMethods: ['instapay', 'vodafone', 'fawry', 'card'],
    installmentEligible: false,
    installmentParts: 1,
    gatewaySummary: 'InstaPay · Vodafone Cash · Fawry · Paymob',
  },
  SAR: {
    code: 'SAR',
    hubCity: 'الرياض',
    countryLabel: 'السعودية',
    marketTag: 'SA',
    defaultPaymentMethod: 'mada',
    recommendedPaymentMethods: ['mada', 'tabby', 'applepay', 'card'],
    installmentEligible: true,
    installmentProvider: 'Tabby',
    installmentParts: 4,
    gatewaySummary: 'Mada · Tabby (4 دفعات) · Apple Pay · Moyasar',
  },
  AED: {
    code: 'AED',
    hubCity: 'دبي',
    countryLabel: 'الإمارات',
    marketTag: 'AE',
    defaultPaymentMethod: 'applepay',
    recommendedPaymentMethods: ['applepay', 'tabby', 'card'],
    installmentEligible: true,
    installmentProvider: 'Tabby',
    installmentParts: 4,
    gatewaySummary: 'Apple Pay · Tabby (4 دفعات) · Visa / Mastercard · Tap',
  },
  USD: {
    code: 'USD',
    hubCity: 'دولي',
    countryLabel: 'عالمي',
    marketTag: 'INTL',
    defaultPaymentMethod: 'card',
    recommendedPaymentMethods: ['card', 'applepay'],
    installmentEligible: false,
    installmentParts: 1,
    gatewaySummary: 'Stripe · Visa / Mastercard · Apple Pay',
  },
};

export const REGIONAL_CURRENCY_ORDER: CurrencyCode[] = ['EGP', 'SAR', 'AED', 'USD'];

export const CURRENCY_STORAGE_KEY = 'qeshawy_selected_currency_v1';

export interface ConvertedCurrencyBreakdownItem {
  code: CurrencyCode;
  hubCity: string;
  arabicLabel: string;
  shortLabel: string;
  amount: number;
  numberText: string;
  suffixText: string;
  formatted: string;
  rateFromUsd: number;
  rateLabel: string;
}

/**
 * Returns the effective USD -> target exchange rate using CMS-configurable rates with safe fallbacks.
 */
export function getEffectiveExchangeRate(
  currency: CurrencyCode,
  rates?: PricingSectionData['rates']
): number {
  if (currency === 'USD') return 1;
  const candidate = rates?.[currency];
  if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate > 0) {
    return candidate;
  }
  return CURRENCIES[currency].rateFromUsd;
}

/**
 * Builds a clean exchange rate label (e.g. "1 USD = 50 ج.م").
 */
export function formatExchangeRateLabel(
  currency: CurrencyCode,
  rates?: PricingSectionData['rates']
): string {
  if (currency === 'USD') {
    return 'السعر الأساسي بالدولار الأمريكي (USD)';
  }
  const rate = getEffectiveExchangeRate(currency, rates);
  const cleanRate = Number.isInteger(rate) ? String(rate) : rate.toFixed(2);
  return `1 USD = ${cleanRate} ${CURRENCIES[currency].shortLabel}`;
}

/**
 * Computes instant regional conversion across all 4 supported currencies (EGP, SAR, AED, USD).
 */
export function convertAmountAcrossCurrencies(
  priceUsd: number,
  rates: PricingSectionData['rates']
): ConvertedCurrencyBreakdownItem[] {
  const safeUsd = Math.max(0, Number.isFinite(priceUsd) ? priceUsd : 0);
  const safeRates: PricingSectionData['rates'] = {
    EGP: getEffectiveExchangeRate('EGP', rates),
    SAR: getEffectiveExchangeRate('SAR', rates),
    AED: getEffectiveExchangeRate('AED', rates),
  };

  return REGIONAL_CURRENCY_ORDER.map((code) => {
    const config = CURRENCIES[code];
    const meta = REGIONAL_CURRENCY_META[code];
    const amount = convertDynamicPrice(safeUsd, code, safeRates);
    const parts = formatDynamicPriceParts(safeUsd, code, safeRates);
    const formatted = formatDynamicPrice(safeUsd, code, safeRates);
    const rate = getEffectiveExchangeRate(code, safeRates);

    return {
      code,
      hubCity: meta.hubCity,
      arabicLabel: config.arabicLabel,
      shortLabel: config.shortLabel,
      amount,
      numberText: parts.numberText,
      suffixText: parts.suffixText,
      formatted,
      rateFromUsd: rate,
      rateLabel: formatExchangeRateLabel(code, safeRates),
    };
  });
}

export interface RegionalInstallmentPreview {
  eligible: boolean;
  provider: string;
  parts: number;
  perInstallmentAmount: number;
  perInstallmentFormatted: string;
  summaryArabic: string;
}

/**
 * Calculates interest-free regional installment splits (e.g., Tabby 4 payments in SAR / AED).
 */
export function calculateRegionalInstallment(
  priceUsd: number,
  currency: CurrencyCode,
  rates: PricingSectionData['rates']
): RegionalInstallmentPreview | null {
  const meta = REGIONAL_CURRENCY_META[currency];
  if (!meta.installmentEligible || !meta.installmentProvider || meta.installmentParts <= 1) {
    return null;
  }

  const safeRates: PricingSectionData['rates'] = {
    EGP: getEffectiveExchangeRate('EGP', rates),
    SAR: getEffectiveExchangeRate('SAR', rates),
    AED: getEffectiveExchangeRate('AED', rates),
  };
  const totalLocal = convertDynamicPrice(priceUsd, currency, safeRates);
  const perPart = Math.ceil(totalLocal / meta.installmentParts);
  const perFormatted = `${perPart.toLocaleString('en-US')} ${CURRENCIES[currency].shortLabel}`;

  return {
    eligible: true,
    provider: meta.installmentProvider,
    parts: meta.installmentParts,
    perInstallmentAmount: perPart,
    perInstallmentFormatted: perFormatted,
    summaryArabic: `أو ${meta.installmentParts} دفعات بدون فوائد بقيمة ${perFormatted} عبر ${meta.installmentProvider}`,
  };
}

export interface RankedPaymentMethod {
  id: PaymentMethodId;
  label: string;
  badge: string;
  region: string;
  recommended: boolean;
}

/**
 * Orders checkout payment methods so methods tailored to the active regional currency appear first.
 */
export function getRankedPaymentMethodsForCurrency(
  currency: CurrencyCode
): RankedPaymentMethod[] {
  const recommendedSet = new Set(REGIONAL_CURRENCY_META[currency].recommendedPaymentMethods);
  const orderIndex = (id: PaymentMethodId) => {
    const idx = REGIONAL_CURRENCY_META[currency].recommendedPaymentMethods.indexOf(id);
    return idx === -1 ? 99 : idx;
  };

  return [...PAYMENT_METHODS]
    .sort((a, b) => orderIndex(a.id) - orderIndex(b.id))
    .map((pm) => ({
      id: pm.id,
      label: pm.label,
      badge: pm.badge,
      region: pm.region,
      recommended: recommendedSet.has(pm.id),
    }));
}

/**
 * Infers the visitor's regional currency from an IANA timezone string.
 */
export function detectRegionalCurrencyFromTimezone(timeZone?: string): CurrencyCode {
  if (!timeZone || typeof timeZone !== 'string') return 'USD';
  const tz = timeZone.toLowerCase();
  if (tz.includes('cairo') || tz.includes('egypt')) return 'EGP';
  if (tz.includes('riyadh') || tz.includes('jeddah') || tz.includes('saudi')) return 'SAR';
  if (tz.includes('dubai') || tz.includes('abu_dhabi') || tz.includes('muscat')) return 'AED';
  return 'USD';
}

export function isValidCurrencyCode(value: unknown): value is CurrencyCode {
  return (
    typeof value === 'string' &&
    CURRENCY_LIST.some((c) => c.code === value)
  );
}

export function loadPersistedCurrency(): CurrencyCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
    return isValidCurrencyCode(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function persistSelectedCurrency(currency: CurrencyCode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
  } catch {
    // Ignore storage quota errors
  }
}
