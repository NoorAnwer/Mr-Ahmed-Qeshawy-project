import React, { useEffect, useState } from 'react';
import { Clock, Mail, MessageCircle, Phone } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeDigits } from '../lib/domLanguageEnforcer';
import { sanitizeUrl } from '../lib/siteContent';
import { isValidEmail } from '../lib/pricing';
import { buildWhatsAppUrl, getStoredUtmParams, trackEvent } from '../lib/tracking';
import type { PublicRoutePath } from '../lib/publicRoutes';
import type { SiteTheme } from '../lib/themeMode';
import RidgelineDitherFooter, {
  RidgelineColumn,
  RidgelineSocial,
  RidgelineSocialIcon,
} from './RidgelineDitherFooter';

export interface SiteFooterProps {
  onNavigate: (href: string) => void;
  onOpenConsult: (serviceName: string) => void;
  activePath: PublicRoutePath;
  siteTheme?: SiteTheme;
}

function getCityTimes() {
  const now = new Date();
  const fmt = (timeZone: string) =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZone,
    }).format(now);

  return {
    cairo: fmt('Africa/Cairo'),
    riyadh: fmt('Asia/Riyadh'),
    dubai: fmt('Asia/Dubai'),
  };
}

/**
 * Shared public website footer across Page 1 (/) and Page 2 (/about).
 * Adapts smoothly to Light Mode (crisp white) and Dark Mode (deep obsidian),
 * includes live retro dot-matrix "QESHAWY" wordmark at the bottom, and
 * intentionally contains ZERO links or buttons pointing to the Admin Dashboard.
 */
export function SiteFooter({
  onNavigate,
  onOpenConsult,
  activePath,
  siteTheme = 'light',
}: SiteFooterProps) {
  const { content } = useSiteContent();
  const { isEn, lang } = useLanguage();
  const socialLinks = content.social.links;
  const [clocks, setClocks] = useState(getCityTimes);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  const isDark = siteTheme === 'dark';

  useEffect(() => {
    const timer = setInterval(() => {
      setClocks(getCityTimes());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const waDigits =
    content.general.contactWhatsApp.replace(/[^\d]/g, '') || '201060623482';

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(newsletterEmail)) {
      setNewsletterError(
        isEn
          ? 'Please enter a valid email address to subscribe.'
          : 'يرجى إدخال بريد إلكتروني صحيح للاشتراك في النشرة.'
      );
      return;
    }
    setNewsletterError('');
    setNewsletterSuccess(true);
    trackEvent('NewsletterSignup', { email_domain: newsletterEmail.split('@')[1] });
    setNewsletterEmail('');
  };

  return (
    <>
      <RidgelineDitherFooter
        preset={isDark ? 'night' : 'qeshawy'}
        seed={19}
        ridges={6}
        pixel={2}
        mist={0.76}
        drift={1}
        interactive
        altimeter
        height="720px"
        sceneMinHeight="230px"
        name={isEn ? 'Qeshawy · Eng. Ahmed Qeshawy' : 'القيشاوي · م. أحمد القيشاوي'}
        brandHref={activePath}
        tagline={
          isEn
            ? content.general.copyOverrides?.footerTaglineEn ||
              'Modern Growth Lab • Special Course Academy — With Qeshawy, marketing becomes effortless when engineered right. Applied courses with calculators, rubric-graded tasks, and PMO consulting across Cairo, Riyadh & Dubai.'
            : content.general.copyOverrides?.footerTaglineAr ||
              'مختبر النمو الحديث • أكاديمية الكورسات المتخصصة — مع القيشاوي… التسويق أسهل لما تمشيه صح. كورسات تطبيقية بالأدوات والمهام المقيّمة واستشارات مكاتب إدارة المشاريع في القاهرة والرياض ودبي.'
        }
        topStrip={
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div
              className={`flex items-center justify-between sm:border-e sm:pe-5 ${
                isDark ? 'sm:border-slate-800' : 'sm:border-slate-200'
              }`}
            >
              <span
                className={`inline-flex items-center gap-2 font-semibold ${
                  isDark ? 'text-slate-100' : 'text-[#0F172A]'
                }`}
              >
                <Clock className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                <span>{isEn ? 'Cairo (EET)' : 'القاهرة (EET)'}</span>
              </span>
              <span
                dir="ltr"
                className={`font-mono-num font-semibold ${
                  isDark ? 'text-slate-100' : 'text-[#0F172A]'
                }`}
              >
                {localizeDigits(clocks.cairo, lang)}
              </span>
            </div>
            <div
              className={`flex items-center justify-between sm:border-e sm:pe-5 ${
                isDark ? 'sm:border-slate-800' : 'sm:border-slate-200'
              }`}
            >
              <span
                className={`inline-flex items-center gap-2 font-semibold ${
                  isDark ? 'text-slate-100' : 'text-[#0F172A]'
                }`}
              >
                <Clock className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
                <span>{isEn ? 'Riyadh (AST)' : 'الرياض (AST)'}</span>
              </span>
              <span
                dir="ltr"
                className={`font-mono-num font-semibold ${
                  isDark ? 'text-slate-100' : 'text-[#0F172A]'
                }`}
              >
                {localizeDigits(clocks.riyadh, lang)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span
                className={`inline-flex items-center gap-2 font-semibold ${
                  isDark ? 'text-slate-100' : 'text-[#0F172A]'
                }`}
              >
                <Clock className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                <span>{isEn ? 'Dubai (GST)' : 'دبي (GST)'}</span>
              </span>
              <span
                dir="ltr"
                className={`font-mono-num font-semibold ${
                  isDark ? 'text-slate-100' : 'text-[#0F172A]'
                }`}
              >
                {localizeDigits(clocks.dubai, lang)}
              </span>
            </div>
          </div>
        }
        brandExtra={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <a
              href={`mailto:${content.general.contactEmail}`}
              className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
                isDark
                  ? 'text-slate-200 hover:text-[#38BDF8]'
                  : 'text-[#0F172A] hover:text-[#029CE2]'
              }`}
            >
              <Mail className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
              <span dir="ltr" className="font-mono-num">
                {content.general.contactEmail}
              </span>
            </a>
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('ContactWhatsApp', { source: 'footer_phone' })}
              className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
                isDark
                  ? 'text-slate-200 hover:text-[#10B981]'
                  : 'text-[#0F172A] hover:text-[#059669]'
              }`}
            >
              <Phone className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
              <span dir="ltr" className="font-mono-num">
                {content.general.contactWhatsApp}
              </span>
            </a>
          </div>
        }
        socials={socialLinks.map(
          (soc): RidgelineSocial => ({
            icon: (['linkedin', 'youtube', 'instagram', 'tiktok', 'facebook', 'snapchat'].includes(
              soc.id
            )
              ? soc.id
              : 'x') as RidgelineSocialIcon,
            href: sanitizeUrl(soc.url, '#'),
            label: `${soc.name} (${soc.handle})`,
          })
        )}
        columns={
          [
            {
              title: isEn ? 'Main Pages' : 'الصفحات الرئيسية',
              links: [
                {
                  label: isEn
                    ? 'Courses & Smart Marketer Diploma'
                    : 'الكورسات ودبلومة المسوق الذكي',
                  onClick: () => onNavigate('/'),
                  badge:
                    activePath === '/'
                      ? isEn
                        ? 'Current'
                        : 'الحالية'
                      : isEn
                        ? '107 Lessons'
                        : '107 دروس',
                },
                {
                  label: isEn ? 'About Eng. Ahmed Qeshawy' : 'عن م. أحمد القيشاوي',
                  onClick: () => onNavigate('/about'),
                  badge:
                    activePath === '/about'
                      ? isEn
                        ? 'Current'
                        : 'الحالية'
                      : undefined,
                },
                {
                  label: isEn ? 'Student Profile & Portal' : 'بروفايل ولوحة الطالب',
                  onClick: () => onNavigate('/student'),
                },
                {
                  label: isEn ? 'Plans & Pricing' : 'الباقات والأسعار',
                  onClick: () => onNavigate('/#pricing'),
                },
                {
                  label: isEn ? 'FAQ' : 'الأسئلة الشائعة',
                  onClick: () => onNavigate('/#faq'),
                },
              ],
            },
            {
              title: isEn ? 'Advisory & Consulting' : 'الخبرة والاستشارات',
              links: [
                {
                  label: isEn ? 'Credentials & Accreditations' : 'الاعتمادات والشهادات',
                  onClick: () => onNavigate('/about#about'),
                },
                {
                  label: isEn
                    ? 'Client Results & Student Reviews'
                    : 'نتائج العملاء وآراء المتدربين',
                  onClick: () => onNavigate('/about#student-reviews'),
                },
                {
                  label: isEn ? 'PMO Setup & Governance' : 'تأسيس مكاتب PMO',
                  onClick: () => onOpenConsult('تأسيس PMO'),
                },
                {
                  label: isEn ? 'Corporate Marketing Audit' : 'تدقيق تسويقي للشركات',
                  onClick: () => onOpenConsult('تدقيق تسويقي'),
                },
              ],
            },
            {
              title: isEn ? 'Content & Contact' : 'المحتوى والتواصل',
              links: [
                {
                  label: isEn ? 'Eng. Ahmed Qeshawy Story' : 'قصة م. أحمد القيشاوي',
                  onClick: () => onNavigate('/about#qeshawy-story'),
                },
                {
                  label: isEn ? 'YouTube Channel (@qeshawy)' : 'قناة يوتيوب (@qeshawy)',
                  href: sanitizeUrl(
                    content.videos.youtubeChannelUrl,
                    'https://youtube.com/@qeshawy'
                  ),
                  external: true,
                },
                {
                  label: isEn
                    ? 'Interactive ROAS & CAC Calculator'
                    : 'حاسبة ROAS و CAC التفاعلية',
                  onClick: () => onNavigate('/#tools-lab'),
                },
                {
                  label: isEn ? 'WhatsApp Direct' : 'تواصل عبر واتساب',
                  href: `https://wa.me/${waDigits}`,
                  external: true,
                },
              ],
            },
          ] as RidgelineColumn[]
        }
        middleSlot={
          <div
            className={`qeshawy-shine-panel flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center ${
              isDark
                ? 'border-slate-700/70 bg-slate-900/60'
                : 'border-slate-200/90 bg-slate-50/75'
            }`}
          >
            <div>
              <p
                className={`text-xs font-bold ${
                  isDark ? 'text-slate-100' : 'text-[#0F172A]'
                }`}
              >
                {isEn
                  ? 'Modern Growth Lab Weekly Brief'
                  : 'النشرة الأسبوعية لمختبر النمو الحديث'}
              </p>
              <p
                className={`mt-0.5 text-xs ${
                  isDark ? 'text-slate-300' : 'text-[#475569]'
                }`}
              >
                {isEn
                  ? 'One verified case study or free execution template every week from Cairo, Riyadh & Dubai.'
                  : 'دراسة حالة حقيقية أو أداة تنفيذ مجانية كل أسبوع من أسواق القاهرة والرياض ودبي.'}
              </p>
            </div>
            {newsletterSuccess ? (
              <p
                role="status"
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                  isDark
                    ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                    : 'border-emerald-200 bg-emerald-50 text-[#059669]'
                }`}
              >
                {isEn
                  ? 'Your email has been subscribed to the weekly brief.'
                  : 'تم تسجيل بريدك بنجاح في النشرة الأسبوعية.'}
              </p>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                noValidate
                className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  {isEn ? 'Newsletter Email' : 'البريد الإلكتروني للنشرة'}
                </label>
                <div className="flex flex-col">
                  <input
                    id="newsletter-email"
                    type="email"
                    dir="ltr"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="you@company.com"
                    className={`w-full sm:w-56 rounded-full border px-4 py-2 text-xs focus:border-[#029CE2] focus:outline-none focus:ring-2 focus:ring-[#029CE2]/30 ${
                      isDark
                        ? 'border-slate-700 bg-slate-950/75 text-slate-100 placeholder:text-slate-500'
                        : 'border-slate-300 bg-white text-[#0F172A] placeholder:text-slate-400'
                    }`}
                  />
                  {newsletterError && (
                    <p
                      role="alert"
                      className={`mt-1 text-[11px] font-medium ${
                        isDark ? 'text-red-400' : 'text-red-600'
                      }`}
                    >
                      {newsletterError}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#029CE2] text-white hover:bg-[#10B981] hover:text-[#0F172A]'
                      : 'bg-[#0F172A] text-white hover:bg-[#029CE2]'
                  }`}
                >
                  {isEn ? 'Subscribe' : 'انضمام للنشرة'}
                </button>
              </form>
            )}
          </div>
        }
        copyright={
          isEn
            ? content.general.copyOverrides?.footerCopyrightEn ||
              '© 2026 Qeshawy — Modern Growth Lab • Special Course Academy. All rights reserved.'
            : content.general.copyOverrides?.footerCopyrightAr ||
              '© 2026 القيشاوي — مختبر النمو الحديث • أكاديمية الكورسات المتخصصة. جميع الحقوق محفوظة.'
        }
        credit={{
          prefix: isEn ? 'Leadership. And Impact —' : 'القيادة. والأثر —',
          label: isEn ? 'Cairo · Riyadh · Dubai' : 'القاهرة · الرياض · دبي',
          href: activePath,
        }}
      />

      {/* Floating WhatsApp Button (rests flush left at scroll=0, smoothly glides beside Back-to-Top once visible) */}
      <a
        href={buildWhatsAppUrl(
          isEn
            ? 'Hello Eng. Ahmed Qeshawy, I would like to inquire about Corporate PMO Consulting or the Smart Marketer Diploma.'
            : 'مرحباً م. أحمد القيشاوي، أرغب في الاستفسار عن استشارات الشركات (PMO) أو دبلومة المسوق الذكي.',
          getStoredUtmParams()
        )}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('ContactWhatsApp', { source: 'floating_pmo_button' })}
        aria-label={isEn ? 'PMO Consulting via WhatsApp' : 'استشارات PMO عبر واتساب'}
        title={isEn ? 'PMO Consulting via WhatsApp' : 'استشارات PMO عبر واتساب'}
        className={`qeshawy-wa-fab fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] ${
          isEn
            ? 'right-[max(1.5rem,env(safe-area-inset-right))]'
            : 'left-[max(1.5rem,env(safe-area-inset-left))]'
        } z-50 hidden h-[52px] sm:inline-flex items-center gap-2 rounded-full bg-[#029CE2] px-4 text-xs font-bold text-white shadow-[0_10px_26px_-10px_rgba(2,156,226,0.65)] hover:bg-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2]`}
      >
        <MessageCircle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">{isEn ? 'WhatsApp' : 'واتساب'}</span>
      </a>
    </>
  );
}
