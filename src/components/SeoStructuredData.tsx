import { useEffect } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import type { CurrencyCode } from '../lib/pricing';
import { buildSiteSeoJsonLd, serializeJsonLd } from '../lib/seoSchema';

interface SeoStructuredDataProps {
  currency: CurrencyCode;
}

const LIVE_SCHEMA_SCRIPT_ID = 'qeshawy-seo-jsonld';
const STATIC_SCHEMA_SCRIPT_ID = 'qeshawy-static-seo-schema';

/**
 * Keeps Schema.org JSON-LD (FAQPage + Course ItemList + EducationalOrganization)
 * and canonical URL synchronized with live CMS content and selected currency.
 */
export function SeoStructuredData({ currency }: SeoStructuredDataProps) {
  const { content } = useSiteContent();

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const currentUrl = `${window.location.origin}${window.location.pathname}`;
    const doc = buildSiteSeoJsonLd({
      siteUrl: currentUrl,
      content,
      currency,
    });
    const serialized = serializeJsonLd(doc);

    // Replace static pre-rendered baseline script once hydrated to avoid duplicate JSON-LD graphs
    const staticEl = document.getElementById(STATIC_SCHEMA_SCRIPT_ID);
    if (staticEl) {
      staticEl.remove();
    }

    let scriptEl = document.getElementById(
      LIVE_SCHEMA_SCRIPT_ID
    ) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = LIVE_SCHEMA_SCRIPT_ID;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = serialized;

    // Sync canonical link and og:url dynamically per applet-seo guidelines
    let canonicalEl = document.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = currentUrl;

    let ogUrlEl = document.querySelector(
      'meta[property="og:url"]'
    ) as HTMLMetaElement | null;
    if (!ogUrlEl) {
      ogUrlEl = document.createElement('meta');
      ogUrlEl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlEl);
    }
    ogUrlEl.content = currentUrl;
  }, [content, currency]);

  return null;
}
