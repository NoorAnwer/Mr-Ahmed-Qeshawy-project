import type { SiteLanguage } from './i18n';

export const ADMIN_TOUR_STORAGE_PREFIX = 'qeshawy_admin_tour_v1_done:';

export interface AdminTourStep {
  id: string;
  targetView: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  tipAr: string;
  tipEn: string;
}

export const ADMIN_TOUR_STEPS: ReadonlyArray<AdminTourStep> = [
  {
    id: 'welcome-overview',
    targetView: 'dashboard',
    titleAr: 'مرحباً بك في مركز تحكم القيشاوي',
    titleEn: 'Welcome to Qeshawy Control Center',
    descriptionAr:
      'من هنا تتابع الإيرادات، اشتراكات الطلاب، ومعدلات إتمام الكورسات مباشرة. يمكنك أيضاً تصدير تقرير إحصائيات الطلاب بصيغة ملف جدول بيانات بضغطة واحدة.',
    descriptionEn:
      'Monitor real-time revenue, student enrollments, and course completion metrics from one view. You can also export student enrollment & completion statistics as a CSV report with one click.',
    tipAr: 'جرّب زر "تصدير إحصائيات الطلاب" في أعلى لوحة القيادة.',
    tipEn: 'Try the "Export Enrollments CSV" button right in the Overview toolbar.',
  },
  {
    id: 'site-studio-nocode',
    targetView: 'studio',
    titleAr: 'استوديو الموقع بدون أكواد (نصوص، صور، أقسام، وكورسات)',
    titleEn: 'No-Code Site Studio (Copy, Images, Sections & Courses)',
    descriptionAr:
      'أضف كورساً جديداً بالكامل، تحكم في العداد المباشر، عدّل النصوص الرئيسية، غيّر صور وأغلفة الموقع برفع ملفات مباشرة، وأضف أو أخفِ الأقسام بكل حرية.',
    descriptionEn:
      'Launch brand-new courses, tune the live enrollment counter, edit site copy, upload fresh hero/course covers, and add, reorder, or toggle visibility of website sections—zero code required.',
    tipAr: 'اضغط "حفظ ونشر" بعد كل تعديل ليظهر فوراً على الموقع المباشر.',
    tipEn: 'Click "Save & Publish" to push any change straight to the live website.',
  },
  {
    id: 'videos-thumbnails',
    targetView: 'videos',
    titleAr: 'إدارة الفيديوهات وتخصيص الصورة المصغّرة (الغلاف)',
    titleEn: 'Videos, Reels & Custom Thumbnail Studio',
    descriptionAr:
      'ارفع فيديوهات مجانية أو مدفوعة، واختر لكل فيديو بين رفع صورة غلاف مخصصة، أو عرض أول لقطة من الفيديو تلقائياً، أو حذف الصورة المصغّرة تماماً.',
    descriptionEn:
      'Upload Free or Paid VIP videos and pick how every video card looks: upload a Custom Cover image, use the First Video Frame automatically, or Remove Thumbnail completely.',
    tipAr: 'تظهر أزرار التحكم السريع في الغلاف مباشرة على كل بطاقة فيديو.',
    tipEn: 'Quick thumbnail controls appear right inside every video card.',
  },
  {
    id: 'diploma-curriculum',
    targetView: 'diploma',
    titleAr: 'إدارة منهج دبلومة المسوّق الذكي',
    titleEn: 'Smart Marketer Diploma Curriculum Manager',
    descriptionAr:
      'نظّم الوحدات والدروس، أضف فيديوهات الدروس وملفات التطبيقات العملية، وتحكم في حالة نشر كل درس ومعاينته المجانية للطلاب.',
    descriptionEn:
      'Organize diploma modules and lessons, attach lesson videos and worksheets, and toggle published status or free previews for prospective students.',
    tipAr: 'تتحدّث عدادات الساعات والدروس في الموقع تلقائياً من هنا.',
    tipEn: 'Hero hours and lesson totals automatically sync from this curriculum.',
  },
  {
    id: 'pricing-plans',
    targetView: 'pricing',
    titleAr: 'الباقات والأسعار والعملات',
    titleEn: 'Pricing Plans & Multi-Currency Controls',
    descriptionAr:
      'تحكم في أسعار الباقات بالدولار، الجنيه المصري، الريال السعودي، والدرهم الإماراتي، وحدّث مميزات كل باقة ونسب الخصم فورياً.',
    descriptionEn:
      'Update plan prices across USD, EGP, SAR, and AED, customize plan feature bullets, and manage promotional discounts instantaneously.',
    tipAr: 'أي تعديل في الباقات ينعكس مباشرة في نافذة الدفع الفوري.',
    tipEn: 'Plan updates immediately reflect inside the checkout modal.',
  },
  {
    id: 'crm-orders-export',
    targetView: 'crm',
    titleAr: 'الطلبات وإدارة عملاء الأكاديمية',
    titleEn: 'Student Orders, CRM & CSV Exports',
    descriptionAr:
      'راجع طلبات الاشتراك الجديدة، حدّث حالات الدفع، تواصل مع الطلاب عبر واتساب، وصدّر تقارير الطلبات وإحصائيات الإتمام بضغطة زر.',
    descriptionEn:
      'Review incoming student enrollments, update payment statuses, follow up on WhatsApp, and export order logs or course completion CSV reports anytime.',
    tipAr: 'يمكنك إعادة تشغيل هذه الجولة في أي وقت من زر "جولة تعريفية" بالأعلى.',
    tipEn: 'You can replay this tour anytime from the "Guided Tour" button in the top bar.',
  },
];

export function buildAdminTourStorageKey(adminIdentity?: string | null): string {
  const normalized = (adminIdentity || 'default-admin').trim().toLowerCase();
  return `${ADMIN_TOUR_STORAGE_PREFIX}${normalized}`;
}

export function isAdminTourCompleted(
  adminIdentity?: string | null,
  storage?: Pick<Storage, 'getItem'> | null
): boolean {
  const targetStorage =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!targetStorage) return false;
  try {
    return targetStorage.getItem(buildAdminTourStorageKey(adminIdentity)) === '1';
  } catch {
    return false;
  }
}

export function markAdminTourCompleted(
  adminIdentity?: string | null,
  storage?: Pick<Storage, 'setItem'> | null
): void {
  const targetStorage =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!targetStorage) return;
  try {
    targetStorage.setItem(buildAdminTourStorageKey(adminIdentity), '1');
  } catch {
    // ignore storage errors
  }
}

export function resetAdminTourCompletion(
  adminIdentity?: string | null,
  storage?: Pick<Storage, 'removeItem'> | null
): void {
  const targetStorage =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!targetStorage) return;
  try {
    targetStorage.removeItem(buildAdminTourStorageKey(adminIdentity));
  } catch {
    // ignore storage errors
  }
}

export function shouldAutoStartAdminTour(options: {
  adminIdentity?: string | null;
  search?: string;
  storage?: Pick<Storage, 'getItem'> | null;
}): boolean {
  const { adminIdentity, search = '', storage } = options;
  if (search) {
    const params = new URLSearchParams(search);
    if (params.get('autostart') === '1' || params.get('tour') === '1') {
      return true;
    }
    if (params.get('tour') === '0') {
      return false;
    }
  }
  return !isAdminTourCompleted(adminIdentity, storage);
}

export function getTourStepCopy(step: AdminTourStep, lang: SiteLanguage) {
  return lang === 'en'
    ? {
        title: step.titleEn,
        description: step.descriptionEn,
        tip: step.tipEn,
      }
    : {
        title: step.titleAr,
        description: step.descriptionAr,
        tip: step.tipAr,
      };
}
