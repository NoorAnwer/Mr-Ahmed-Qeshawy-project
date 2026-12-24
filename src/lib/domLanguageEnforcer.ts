import type { SiteLanguage } from './i18n';

export const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

const PROTECTED_TOKEN_REGEX =
  /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|@[a-zA-Z0-9_.-]+|#[0-9a-fA-F]{3,8}\b|\/[a-zA-Z0-9_./-]+\.[a-zA-Z0-9]{2,5})/g;

/**
 * Converts Western digits (0-9) to Arabic-Indic digits (٠-٩),
 * while keeping URLs, emails, handles, and hex colors intact.
 */
export function toArabicDigits(input: string): string {
  if (!input || !/[0-9]/.test(input)) return input;
  return mapUnprotectedSegments(input, (seg) =>
    seg.replace(/[0-9]/g, (d) => ARABIC_INDIC_DIGITS[Number(d)])
  );
}

/**
 * Converts Arabic-Indic (٠-٩) and Extended Arabic-Indic (۰-۹) digits to Western digits (0-9).
 */
export function toWesternDigits(input: string): string {
  if (!input) return input;
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function localizeDigits(input: string, lang: SiteLanguage): string {
  return lang === 'ar' ? toArabicDigits(input) : toWesternDigits(input);
}

function mapUnprotectedSegments(input: string, transform: (segment: string) => string): string {
  const parts = input.split(PROTECTED_TOKEN_REGEX);
  if (parts.length === 1) return transform(input);
  return parts
    .map((part, idx) => (idx % 2 === 1 ? part : transform(part)))
    .join('');
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/* ── Exact UI Dictionary: English -> Arabic ──────────────────────────────── */
const EN_TO_AR_EXACT: Record<string, string> = {
  // Brand & Navigation
  QESHAWY: 'القيشاوي',
  Qeshawy: 'القيشاوي',
  'Qeshawy — Modern Growth Lab': 'القيشاوي — مختبر النمو الحديث',
  'Modern Growth Lab': 'مختبر النمو الحديث',
  'Special Course': 'سبيشيال كورس',
  'Special Course Academy': 'أكاديمية سبيشيال كورس',
  'Eng. Ahmed Qeshawy': 'م. أحمد القيشاوي',
  'Eng. Ahmed Omar Qeshawy': 'م. أحمد عمر القيشاوي',
  'Ahmed Qeshawy': 'أحمد القيشاوي',
  'Ahmed Omar Qeshawy': 'أحمد عمر القيشاوي',
  ACTIVE: 'نشط',
  LIVE: 'مباشر',
  NEW: 'جديد',
  PRO: 'احترافي',
  VIP: 'كبار الشخصيات',
  HOT: 'مميز',
  BESTSELLER: 'الأكثر مبيعاً',
  POPULAR: 'الأكثر طلباً',
  BETA: 'تجريبي',
  FREE: 'مجاني',
  PAID: 'مدفوع',
  EN: 'الإنجليزية',
  AR: 'العربية',
  English: 'الإنجليزية',
  Arabic: 'العربية',

  // Admin Dashboard Navigation & Workspace
  Dashboard: 'لوحة القيادة',
  Overview: 'نظرة عامة',
  'Site Studio': 'استوديو الموقع',
  'Courses & Content': 'الكورسات والمحتوى',
  'Courses & Diploma': 'الكورسات والدبلومة',
  'Smart Marketer Diploma': 'دبلومة المسوّق الذكي',
  Diploma: 'الدبلومة',
  'Diploma Curriculum': 'منهج الدبلومة',
  'Videos & Reels': 'الفيديوهات والريلز',
  Videos: 'الفيديوهات',
  Reels: 'الريلز',
  Media: 'الوسائط',
  'Media & Videos': 'الوسائط والفيديوهات',
  Pricing: 'الباقات والأسعار',
  'Pricing & Plans': 'الباقات والأسعار',
  'Orders & CRM': 'الطلبات والعملاء',
  CRM: 'إدارة العملاء',
  Orders: 'الطلبات',
  Students: 'المتدربون',
  Enrollments: 'الاشتراكات',
  'Site Content': 'محتوى الموقع',
  General: 'الإعدادات العامة',
  Settings: 'الإعدادات',
  'Social & Proof': 'التواصل والاعتمادات',
  'Social Proof': 'الإثبات الاجتماعي',
  Marketing: 'التسويق والتتبع',
  Analytics: 'التحليلات',
  Reports: 'التقارير',
  Activity: 'النشاط',
  Messages: 'الرسائل',
  Notifications: 'الإشعارات',
  Workspace: 'مساحة العمل',
  Admin: 'المسؤول',
  'Admin Dashboard': 'لوحة تحكم المسؤول',
  'Admin Portal': 'بوابة المسؤول',
  'Control Center': 'مركز التحكم',
  'Guided Tour': 'جولة تعريفية',
  Tour: 'جولة',
  Website: 'الموقع',
  'Back to Website': 'العودة للموقع',
  'View Live Site': 'معاينة الموقع',
  'Sign Out': 'تسجيل الخروج',
  'Sign In': 'تسجيل الدخول',
  Logout: 'تسجيل الخروج',
  Login: 'تسجيل الدخول',
  'Preview Mode': 'وضع المعاينة',
  'Enter Preview': 'دخول وضع المعاينة',
  'Export PDF': 'تصدير بي دي إف',
  'Export CSV': 'تصدير جدول بيانات',
  'Export Enrollments CSV': 'تصدير إحصائيات الطلاب',
  'Export Report': 'تصدير التقرير',
  'Save Changes': 'حفظ التغييرات',
  'Save & Publish': 'حفظ ونشر',
  Publish: 'نشر',
  Published: 'منشور',
  Draft: 'مسودة',
  Cancel: 'إلغاء',
  Close: 'إغلاق',
  Edit: 'تعديل',
  Delete: 'حذف',
  Remove: 'إزالة',
  Add: 'إضافة',
  Create: 'إنشاء',
  Update: 'تحديث',
  Reset: 'إعادة تعيين',
  Search: 'بحث',
  Filter: 'تصفية',
  All: 'الكل',
  Status: 'الحالة',
  Actions: 'الإجراءات',
  Date: 'التاريخ',
  Amount: 'المبلغ',
  Total: 'الإجمالي',
  Revenue: 'الإيرادات',
  'Total Revenue': 'إجمالي الإيرادات',
  'Total Students': 'إجمالي الطلاب',
  'Total Orders': 'إجمالي الطلبات',
  'Active Courses': 'الكورسات النشطة',
  'Completion Rate': 'نسبة الإتمام',
  'Conversion Rate': 'معدل التحويل',
  Pending: 'قيد المراجعة',
  Confirmed: 'مؤكد',
  Completed: 'مكتمل',
  Approved: 'معتمد',
  Rejected: 'مرفوض',
  Refunded: 'مسترد',
  Active: 'نشط',
  Hidden: 'مخفي',
  Visible: 'ظاهر',
  Enabled: 'مفعّل',
  Disabled: 'معطّل',
  On: 'مفعّل',
  Off: 'متوقف',
  Yes: 'نعم',
  No: 'لا',
  Next: 'التالي',
  Previous: 'السابق',
  Back: 'رجوع',
  Skip: 'تخطي',
  'Skip Tour': 'تخطي الجولة',
  Finish: 'إنهاء',
  Done: 'تم',
  Loading: 'جاري التحميل',
  'Loading...': 'جاري التحميل...',
  'Upload Image': 'رفع صورة',
  'Upload Cover': 'رفع غلاف',
  'Upload Video': 'رفع فيديو',
  'Custom Cover': 'غلاف مخصص',
  'First Video Frame': 'أول لقطة من الفيديو',
  'No Thumbnail': 'بدون صورة مصغّرة',
  'Remove Thumbnail': 'حذف الصورة المصغّرة',
  Center: 'المنتصف',
  Top: 'الأعلى',
  Bottom: 'الأسفل',
  'Site Images & Covers': 'صور وأغلفة الموقع',
  'Custom Sections': 'الأقسام المخصصة',
  'New Course': 'كورس جديد',
  'Live Counter': 'العداد المباشر',
  'Typography & Copy': 'النصوص والعناوين',
  Theme: 'المظهر',
  Dark: 'ليلي',
  Light: 'نهاري',
  Palette: 'لوحة الألوان',
};

/* ── Phrase Replacements: English -> Arabic (ordered longest-first) ──────── */
const EN_TO_AR_PHRASES: ReadonlyArray<readonly [string, string]> = [
  ['Smart Marketer Diploma', 'دبلومة المسوّق الذكي'],
  ['Integrated Growth Marketing Diploma', 'دبلومة تسويق النمو المتكاملة'],
  ['Special Course Academy', 'أكاديمية سبيشيال كورس'],
  ['Special Course', 'سبيشيال كورس'],
  ['Modern Growth Lab', 'مختبر النمو الحديث'],
  ['Eng. Ahmed Omar Qeshawy', 'م. أحمد عمر القيشاوي'],
  ['Eng. Ahmed Qeshawy', 'م. أحمد القيشاوي'],
  ['Ahmed Omar Qeshawy', 'أحمد عمر القيشاوي'],
  ['Ahmed Qeshawy', 'أحمد القيشاوي'],
  ['Hybrid Waterfall & Agile', 'الإدارة الهجينة الشلالية والرشيقة'],
  ['Earned Value Management', 'إدارة القيمة المكتسبة'],
  ['Student Enrollment Statistics', 'إحصائيات تسجيل الطلاب'],
  ['Course Completion Rates', 'نسب إتمام الكورسات'],
  ['Export Enrollments CSV', 'تصدير إحصائيات الطلاب'],
  ['First Video Frame', 'أول لقطة من الفيديو'],
  ['Custom Thumbnail', 'صورة مصغّرة مخصصة'],
  ['Remove Thumbnail', 'حذف الصورة المصغّرة'],
  ['No Thumbnail', 'بدون صورة مصغّرة'],
  ['Site Images & Covers', 'صور وأغلفة الموقع'],
  ['Personal Branding', 'العلامة التجارية الشخصية'],
  ['Performance Marketing', 'التسويق بالأداء'],
  ['Growth Marketing', 'تسويق النمو'],
  ['Digital Marketing', 'التسويق الرقمي'],
  ['Marketing Plan', 'خطة التسويق'],
  ['Value Proposition', 'القيمة المقترحة'],
  ['Conversions API', 'واجهة التحويلات'],
  ['Performance Max', 'حملات الأداء الأقصى'],
  ['ROAS & CAC', 'عائد الإنفاق وتكلفة الاستحواذ'],
  ['ROAS & CPA', 'عائد الإنفاق وتكلفة الإجراء'],
  ['CAC & CPA', 'تكلفة الاستحواذ والإجراء'],
  ['Unit Economics', 'اقتصاديات الوحدة'],
  ['Media Buying', 'شراء الإعلانات'],
  ['Media Buyer', 'مشتري الإعلانات'],
  ['Media Plan', 'الخطة الإعلانية'],
  ['Google Search', 'بحث جوجل'],
  ['Google Ads', 'إعلانات جوجل'],
  ['Meta Ads', 'إعلانات ميتا'],
  ['TikTok Ads', 'إعلانات تيك توك'],
  ['Snapchat Ads', 'إعلانات سناب شات'],
  ['LinkedIn Ads', 'إعلانات لينكدإن'],
  ['Vodafone Cash', 'فودافون كاش'],
  ['Orange Cash', 'أورانج كاش'],
  ['Break-Even', 'نقطة التعادل'],
  ['E-Commerce', 'التجارة الإلكترونية'],
  ['Executive Dashboard', 'لوحة القيادة التنفيذية'],
  ['Executive Report', 'التقرير التنفيذي'],
  ['Admin Dashboard', 'لوحة تحكم المسؤول'],
  ['Live Counter', 'العداد المباشر'],
  ['Site Studio', 'استوديو الموقع'],
  ['Quick Actions', 'إجراءات سريعة'],
  ['Guided Tour', 'جولة تعريفية'],
  ['Case Study', 'دراسة حالة'],
  ['Landing Page', 'صفحة هبوط'],
  ['Lead Generation', 'توليد العملاء المحتملين'],
  ['Conversion Rate', 'معدل التحويل'],
  ['Completion Rate', 'نسبة الإتمام'],
  ['Total Revenue', 'إجمالي الإيرادات'],
  ['Total Orders', 'إجمالي الطلبات'],
  ['Total Students', 'إجمالي الطلاب'],
  ['Active Students', 'الطلاب النشطون'],
  ['Save & Publish', 'حفظ ونشر'],
  ['Save Changes', 'حفظ التغييرات'],
  ['Back to Website', 'العودة للموقع'],
  ['View Live Site', 'معاينة الموقع'],
  ['Upload Image', 'رفع صورة'],
  ['Upload Video', 'رفع فيديو'],
  ['Upload Cover', 'رفع غلاف'],
  ['Custom Cover', 'غلاف مخصص'],
  ['YouTube', 'يوتيوب'],
  ['LinkedIn', 'لينكدإن'],
  ['Instagram', 'إنستغرام'],
  ['Facebook', 'فيسبوك'],
  ['WhatsApp', 'واتساب'],
  ['Snapchat', 'سناب شات'],
  ['TikTok', 'تيك توك'],
  ['Instapay', 'إنستاباي'],
  ['Mastercard', 'ماستركارد'],
  ['Paymob', 'باي موب'],
  ['Stripe', 'سترايب'],
  ['Fawry', 'فوري'],
  ['Tabby', 'تابي'],
  ['Tamara', 'تمارا'],
  ['Firebase', 'فايربيس'],
  ['Firestore', 'قاعدة البيانات'],
  ['Google', 'جوجل'],
  ['Meta', 'ميتا'],
  ['Visa', 'فيزا'],
  ['Apple Pay', 'أبل باي'],
  ['QESHAWY', 'القيشاوي'],
  ['Qeshawy', 'القيشاوي'],
  ['Corbel', 'لوحة التحكم'],
  ['LeCurve', 'مختبر النمو'],
];

/* ── Word-level Dictionary: English -> Arabic ────────────────────────────── */
const EN_TO_AR_WORDS: Record<string, string> = {
  pmo: 'مكتب إدارة المشاريع',
  pmp: 'إدارة المشاريع الاحترافية',
  pmi: 'معهد إدارة المشاريع',
  kpi: 'مؤشر أداء',
  kpis: 'مؤشرات الأداء',
  roi: 'العائد على الاستثمار',
  roas: 'عائد الإنفاق الإعلاني',
  cac: 'تكلفة الاستحواذ',
  cpa: 'تكلفة الإجراء',
  cpm: 'تكلفة الألف ظهور',
  cpc: 'تكلفة النقرة',
  ctr: 'معدل النقر',
  cvr: 'معدل التحويل',
  ltv: 'القيمة الدائمة للعميل',
  aov: 'متوسط قيمة الطلب',
  mer: 'نسبة كفاءة التسويق',
  stp: 'التجزئة والاستهداف والتموضع',
  tofu: 'أعلى القمع',
  mofu: 'وسط القمع',
  bofu: 'أسفل القمع',
  b2b: 'قطاع الأعمال',
  b2c: 'قطاع الأفراد',
  crm: 'إدارة العملاء',
  cms: 'إدارة المحتوى',
  seo: 'تحسين محركات البحث',
  csv: 'جدول بيانات',
  pdf: 'بي دي إف',
  qr: 'رمز الاستجابة السريعة',
  faq: 'الأسئلة الشائعة',
  faqs: 'الأسئلة الشائعة',
  url: 'الرابط',
  api: 'الواجهة البرمجية',
  ui: 'واجهة المستخدم',
  ux: 'تجربة المستخدم',
  raci: 'مصفوفة المسؤوليات',
  evm: 'إدارة القيمة المكتسبة',
  agile: 'أجايل',
  waterfall: 'الشلالية',
  hybrid: 'هجين',
  funnel: 'القمع التسويقي',
  funnels: 'الأقماع التسويقية',
  capstone: 'مشروع التخرج',
  rubric: 'معيار التقييم',
  portfolio: 'معرض الأعمال',
  audit: 'تدقيق',
  pixel: 'البكسل',
  attribution: 'نسب التحويل',
  retargeting: 'إعادة الاستهداف',
  scaling: 'التوسع',
  horizontal: 'أفقي',
  vertical: 'رأسي',
  cohort: 'دفعة',
  mentorship: 'إرشاد',
  coaching: 'توجيه',
  toolkit: 'حقيبة أدوات',
  template: 'قالب',
  templates: 'قوالب',
  checklist: 'قائمة تحقق',
  dashboard: 'لوحة التحكم',
  overview: 'نظرة عامة',
  analytics: 'التحليلات',
  revenue: 'الإيرادات',
  orders: 'الطلبات',
  order: 'طلب',
  student: 'طالب',
  students: 'طلاب',
  course: 'كورس',
  courses: 'كورسات',
  diploma: 'دبلومة',
  lesson: 'درس',
  lessons: 'دروس',
  module: 'وحدة',
  modules: 'وحدات',
  video: 'فيديو',
  videos: 'فيديوهات',
  reel: 'ريل',
  reels: 'ريلز',
  thumbnail: 'صورة مصغّرة',
  cover: 'غلاف',
  covers: 'أغلفة',
  image: 'صورة',
  images: 'صور',
  media: 'الوسائط',
  pricing: 'الأسعار',
  plan: 'باقة',
  plans: 'باقات',
  section: 'قسم',
  sections: 'أقسام',
  settings: 'الإعدادات',
  profile: 'الملف الشخصي',
  account: 'الحساب',
  admin: 'المسؤول',
  studio: 'الاستوديو',
  marketing: 'التسويق',
  growth: 'النمو',
  content: 'المحتوى',
  brand: 'العلامة التجارية',
  branding: 'بناء العلامة التجارية',
  strategy: 'استراتيجية',
  social: 'التواصل الاجتماعي',
  proof: 'الإثبات',
  certificate: 'شهادة',
  certificates: 'شهادات',
  payment: 'الدفع',
  payments: 'المدفوعات',
  checkout: 'إتمام الدفع',
  invoice: 'فاتورة',
  export: 'تصدير',
  import: 'استيراد',
  upload: 'رفع',
  download: 'تحميل',
  preview: 'معاينة',
  publish: 'نشر',
  published: 'منشور',
  draft: 'مسودة',
  save: 'حفظ',
  saved: 'تم الحفظ',
  cancel: 'إلغاء',
  close: 'إغلاق',
  edit: 'تعديل',
  delete: 'حذف',
  remove: 'إزالة',
  add: 'إضافة',
  new: 'جديد',
  create: 'إنشاء',
  update: 'تحديث',
  reset: 'إعادة تعيين',
  search: 'بحث',
  filter: 'تصفية',
  all: 'الكل',
  active: 'نشط',
  live: 'مباشر',
  online: 'متصل',
  offline: 'غير متصل',
  pending: 'معلّق',
  confirmed: 'مؤكد',
  completed: 'مكتمل',
  approved: 'معتمد',
  rejected: 'مرفوض',
  hidden: 'مخفي',
  visible: 'ظاهر',
  enabled: 'مفعّل',
  disabled: 'معطّل',
  status: 'الحالة',
  date: 'التاريخ',
  time: 'الوقت',
  total: 'الإجمالي',
  average: 'المتوسط',
  avg: 'متوسط',
  rate: 'معدل',
  progress: 'التقدم',
  score: 'الدرجة',
  hours: 'ساعات',
  hour: 'ساعة',
  hrs: 'ساعة',
  hr: 'ساعة',
  min: 'دقيقة',
  mins: 'دقائق',
  minutes: 'دقائق',
  week: 'أسبوع',
  weeks: 'أسابيع',
  month: 'شهر',
  months: 'أشهر',
  year: 'سنة',
  years: 'سنوات',
  day: 'يوم',
  days: 'أيام',
  usd: 'دولار',
  egp: 'ج.م',
  sar: 'ر.س',
  aed: 'د.إ',
  mp4: 'فيديو',
  webm: 'فيديو',
  mov: 'فيديو',
  png: 'صورة',
  jpg: 'صورة',
  jpeg: 'صورة',
  webp: 'صورة',
  mb: 'ميجابايت',
  kb: 'كيلوبايت',
  hd: 'عالي الدقة',
  pro: 'احترافي',
  vip: 'مميز',
  free: 'مجاني',
  paid: 'مدفوع',
  next: 'التالي',
  prev: 'السابق',
  previous: 'السابق',
  skip: 'تخطي',
  finish: 'إنهاء',
  done: 'تم',
  tour: 'جولة',
  help: 'مساعدة',
  guide: 'دليل',
  step: 'خطوة',
  steps: 'خطوات',
  dark: 'ليلي',
  light: 'نهاري',
  theme: 'المظهر',
  palette: 'الألوان',
  website: 'الموقع',
  home: 'الرئيسية',
  about: 'عن المدرب',
  contact: 'تواصل',
  login: 'دخول',
  logout: 'خروج',
  email: 'البريد الإلكتروني',
  phone: 'الهاتف',
  name: 'الاسم',
  title: 'العنوان',
  subtitle: 'العنوان الفرعي',
  description: 'الوصف',
  summary: 'الملخص',
  category: 'التصنيف',
  tag: 'وسم',
  tags: 'وسوم',
  badge: 'شارة',
  button: 'زر',
  link: 'رابط',
  label: 'تسمية',
  copy: 'نسخ',
  copied: 'تم النسخ',
  open: 'فتح',
  view: 'عرض',
  show: 'إظهار',
  hide: 'إخفاء',
  select: 'اختيار',
  choose: 'اختر',
  change: 'تغيير',
  custom: 'مخصص',
  default: 'افتراضي',
  auto: 'تلقائي',
  manual: 'يدوي',
  center: 'المنتصف',
  top: 'الأعلى',
  bottom: 'الأسفل',
  left: 'يسار',
  right: 'يمين',
  yes: 'نعم',
  no: 'لا',
  ok: 'حسناً',
  error: 'خطأ',
  warning: 'تحذير',
  success: 'نجاح',
  info: 'معلومة',
  note: 'ملاحظة',
  notes: 'ملاحظات',
  jan: 'يناير',
  feb: 'فبراير',
  mar: 'مارس',
  apr: 'أبريل',
  may: 'مايو',
  jun: 'يونيو',
  jul: 'يوليو',
  aug: 'أغسطس',
  sep: 'سبتمبر',
  oct: 'أكتوبر',
  nov: 'نوفمبر',
  dec: 'ديسمبر',
  mon: 'الإثنين',
  tue: 'الثلاثاء',
  wed: 'الأربعاء',
  thu: 'الخميس',
  fri: 'الجمعة',
  sat: 'السبت',
  sun: 'الأحد',
  q1: 'الربع الأول',
  q2: 'الربع الثاني',
  q3: 'الربع الثالث',
  q4: 'الربع الرابع',
  and: 'و',
  or: 'أو',
  of: 'من',
  in: 'في',
  to: 'إلى',
  for: 'لـ',
  with: 'مع',
  by: 'بواسطة',
  from: 'من',
  on: 'على',
  at: 'عند',
  vs: 'مقابل',
  via: 'عبر',
  per: 'لكل',
  your: 'الخاص بك',
  the: '',
  a: '',
  an: '',
  is: '',
  are: '',
};

/* ── Exact UI Dictionary: Arabic -> English ──────────────────────────────── */
const AR_TO_EN_EXACT: Record<string, string> = {
  'القيشاوي': 'Qeshawy',
  'مختبر النمو الحديث': 'Modern Growth Lab',
  'أكاديمية سبيشيال كورس': 'Special Course Academy',
  'سبيشيال كورس': 'Special Course',
  'م. أحمد القيشاوي': 'Eng. Ahmed Qeshawy',
  'م. أحمد عمر القيشاوي': 'Eng. Ahmed Omar Qeshawy',
  'أحمد القيشاوي': 'Ahmed Qeshawy',
  'أحمد عمر القيشاوي': 'Ahmed Omar Qeshawy',
  'الكورسات والدبلومة': 'Courses & Diploma',
  'دبلومة المسوّق الذكي': 'Smart Marketer Diploma',
  'دبلومة المسوق الذكي': 'Smart Marketer Diploma',
  'عن م. أحمد القيشاوي': 'About Eng. Qeshawy',
  'عن المهندس أحمد القيشاوي': 'About Eng. Ahmed Qeshawy',
  'بروفايل المتدرب': 'Student Profile',
  'بروفايل ولوحة المتدرب': 'Student Profile & Dashboard',
  'لوحة الإدارة': 'Admin Dashboard',
  'لوحة التحكم': 'Admin Dashboard',
  'اشترك الآن': 'Enroll Now',
  'اشترك': 'Enroll',
  'تصفح الباقات واشترك الآن': 'Explore Plans & Enroll Now',
  'الأسئلة الشائعة': 'Frequently Asked Questions',
  'الباقات والأسعار': 'Plans & Pricing',
  'الإجراءات السريعة': 'Quick Actions',
  'جاري التحميل...': 'Loading...',
  'حفظ التغييرات': 'Save Changes',
  'حفظ ونشر': 'Save & Publish',
  'إلغاء': 'Cancel',
  'إغلاق': 'Close',
  'التالي': 'Next',
  'السابق': 'Previous',
  'تخطي': 'Skip',
  'تخطي الجولة': 'Skip Tour',
  'إنهاء': 'Finish',
  'جولة تعريفية': 'Guided Tour',
  'العربية': 'Arabic',
  'الإنجليزية': 'English',
  'عربي': 'Arabic',
  'نشط': 'ACTIVE',
  'مباشر': 'LIVE',
  'جديد': 'NEW',
  'مجاني': 'FREE',
  'مدفوع': 'PAID',
  'الكل': 'All',
  'الموقع': 'Website',
};

/* ── Phrase Replacements: Arabic -> English ──────────────────────────────── */
const AR_TO_EN_PHRASES: ReadonlyArray<readonly [string, string]> = [
  ['م. أحمد عمر القيشاوي', 'Eng. Ahmed Omar Qeshawy'],
  ['المهندس أحمد عمر القيشاوي', 'Eng. Ahmed Omar Qeshawy'],
  ['م. أحمد القيشاوي', 'Eng. Ahmed Qeshawy'],
  ['المهندس أحمد القيشاوي', 'Eng. Ahmed Qeshawy'],
  ['أحمد عمر القيشاوي', 'Ahmed Omar Qeshawy'],
  ['أحمد القيشاوي', 'Ahmed Qeshawy'],
  ['دبلومة المسوّق الذكي', 'Smart Marketer Diploma'],
  ['دبلومة المسوق الذكي', 'Smart Marketer Diploma'],
  ['مختبر النمو الحديث', 'Modern Growth Lab'],
  ['أكاديمية سبيشيال كورس', 'Special Course Academy'],
  ['أكاديمية الكورسات المتخصصة', 'Special Course Academy'],
  ['شهادة سبيشيال كورس', 'Special Course Certificate'],
  ['مكتب إدارة المشاريع', 'PMO'],
  ['إدارة المشاريع الاحترافية', 'PMP'],
  ['الأسئلة الشائعة', 'Frequently Asked Questions'],
  ['تصدير إحصائيات الطلاب', 'Export Enrollments CSV'],
  ['صور وأغلفة الموقع', 'Site Images & Covers'],
  ['أول لقطة من الفيديو', 'First Video Frame'],
  ['بدون صورة مصغّرة', 'No Thumbnail'],
  ['بدون صورة مصغرة', 'No Thumbnail'],
  ['حذف الصورة المصغّرة', 'Remove Thumbnail'],
  ['حذف الصورة المصغرة', 'Remove Thumbnail'],
  ['غلاف مخصص', 'Custom Cover'],
  ['تسويق النمو', 'Growth Marketing'],
  ['التسويق الرقمي', 'Digital Marketing'],
  ['التسويق بالأداء', 'Performance Marketing'],
  ['شراء الإعلانات', 'Media Buying'],
  ['إعلانات ميتا', 'Meta Ads'],
  ['إعلانات جوجل', 'Google Ads'],
  ['إعلانات تيك توك', 'TikTok Ads'],
  ['إعلانات سناب شات', 'Snapchat Ads'],
  ['إعلانات لينكدإن', 'LinkedIn Ads'],
  ['فودافون كاش', 'Vodafone Cash'],
  ['إنستاباي', 'Instapay'],
  ['تيك توك', 'TikTok'],
  ['سناب شات', 'Snapchat'],
  ['لينكدإن', 'LinkedIn'],
  ['واتساب', 'WhatsApp'],
  ['يوتيوب', 'YouTube'],
  ['فيسبوك', 'Facebook'],
  ['إنستغرام', 'Instagram'],
  ['مشروع التخرج', 'Capstone Project'],
  ['مؤشرات الأداء', 'KPIs'],
  ['عائد الإنفاق الإعلاني', 'ROAS'],
  ['تكلفة الاستحواذ', 'CAC'],
  ['نقطة التعادل', 'Break-Even'],
  ['القاهرة', 'Cairo'],
  ['الرياض', 'Riyadh'],
  ['دبي', 'Dubai'],
  ['مصر', 'Egypt'],
  ['السعودية', 'Saudi Arabia'],
  ['الإمارات', 'UAE'],
  ['الخليج', 'GCC'],
  ['جنيه مصري', 'EGP'],
  ['ريال سعودي', 'SAR'],
  ['درهم إماراتي', 'AED'],
  ['دولار أمريكي', 'USD'],
  ['ج.م', 'EGP'],
  ['ر.س', 'SAR'],
  ['د.إ', 'AED'],
];

/* ── Word Replacements: Arabic -> English ────────────────────────────────── */
const AR_TO_EN_WORDS: Record<string, string> = {
  القيشاوي: 'Qeshawy',
  ساعة: 'hr',
  ساعات: 'hrs',
  درس: 'lesson',
  دروس: 'lessons',
  محاضرة: 'lecture',
  محاضرات: 'lectures',
  وحدة: 'module',
  وحدات: 'modules',
  طالب: 'student',
  طلاب: 'students',
  متدرب: 'trainee',
  متدربين: 'trainees',
  متدربون: 'trainees',
  كورس: 'course',
  كورسات: 'courses',
  دبلومة: 'diploma',
  شهادة: 'certificate',
  شهادات: 'certificates',
  باقة: 'plan',
  باقات: 'plans',
  أسعار: 'pricing',
  سعر: 'price',
  أسبوع: 'week',
  أسابيع: 'weeks',
  شهر: 'month',
  أشهر: 'months',
  شهور: 'months',
  سنة: 'year',
  سنوات: 'years',
  يوم: 'day',
  أيام: 'days',
  دقيقة: 'min',
  دقائق: 'mins',
  دولار: 'USD',
  مباشر: 'Live',
  مسجل: 'Recorded',
  مجاني: 'Free',
  مدفوع: 'Paid',
  معتمد: 'Certified',
  معتمدة: 'Certified',
  عملي: 'Practical',
  تطبيقي: 'Applied',
  تنفيذي: 'Executive',
  مبتدئ: 'Beginner',
  متوسط: 'Intermediate',
  متقدم: 'Advanced',
  محتوى: 'Content',
  فيديو: 'Video',
  فيديوهات: 'Videos',
  إعلانات: 'Ads',
  تسويق: 'Marketing',
  مشاريع: 'Projects',
  إدارة: 'Management',
  قيادة: 'Leadership',
  تحليل: 'Analytics',
  بيانات: 'Data',
  تقرير: 'Report',
  تقارير: 'Reports',
  ملخص: 'Summary',
  نمو: 'Growth',
  مبيعات: 'Sales',
  عملاء: 'Clients',
  شركات: 'Companies',
  أفراد: 'Individuals',
  مصر: 'Egypt',
  السعودية: 'KSA',
  الإمارات: 'UAE',
  يناير: 'Jan',
  فبراير: 'Feb',
  مارس: 'Mar',
  أبريل: 'Apr',
  مايو: 'May',
  يونيو: 'Jun',
  يوليو: 'Jul',
  أغسطس: 'Aug',
  سبتمبر: 'Sep',
  أكتوبر: 'Oct',
  نوفمبر: 'Nov',
  ديسمبر: 'Dec',
  الأحد: 'Sun',
  الإثنين: 'Mon',
  الاثنين: 'Mon',
  الثلاثاء: 'Tue',
  الأربعاء: 'Wed',
  الخميس: 'Thu',
  الجمعة: 'Fri',
  السبت: 'Sat',
  في: 'in',
  من: 'from',
  إلى: 'to',
  على: 'on',
  عن: 'about',
  مع: 'with',
  عبر: 'via',
  أو: 'or',
  و: 'and',
  بعد: 'after',
  قبل: 'before',
  فوري: 'instant',
  فوراً: 'instantly',
  الآن: 'now',
  جديد: 'new',
  نشط: 'active',
  مكتمل: 'completed',
  مؤكد: 'confirmed',
  معلق: 'pending',
  معلّق: 'pending',
};

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const LATIN_WORD_REGEX = /\b[A-Za-z][A-Za-z0-9'&+-]*\b/g;

const ARABIC_TO_LATIN_MAP: Record<string, string> = {
  أ: 'A', إ: 'E', آ: 'A', ا: 'a', ب: 'b', ت: 't', ث: 'th', ج: 'g',
  ح: 'h', خ: 'kh', د: 'd', ذ: 'dh', ر: 'r', ز: 'z', س: 's', ش: 'sh',
  ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'q',
  ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', ة: 'a', و: 'w', ؤ: 'o',
  ي: 'y', ى: 'a', ئ: 'e', ء: '', لا: 'la', '،': ',', '؛': ';', '؟': '?',
  'ـ': '',
};

const LATIN_TO_ARABIC_DIGRAPHS: ReadonlyArray<readonly [string, string]> = [
  ['tion', 'شن'],
  ['sion', 'جن'],
  ['sh', 'ش'],
  ['ch', 'تش'],
  ['th', 'ث'],
  ['ph', 'ف'],
  ['kh', 'خ'],
  ['gh', 'غ'],
  ['qu', 'كو'],
  ['ck', 'ك'],
  ['ee', 'ي'],
  ['oo', 'و'],
  ['ai', 'اي'],
  ['ou', 'او'],
  ['ing', 'نج'],
];

const LATIN_TO_ARABIC_CHARS: Record<string, string> = {
  a: 'ا', b: 'ب', c: 'ك', d: 'د', e: 'ي', f: 'ف', g: 'ج', h: 'ه',
  i: 'ي', j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', o: 'و', p: 'ب',
  q: 'ق', r: 'ر', s: 'س', t: 'ت', u: 'و', v: 'ف', w: 'و', x: 'كس',
  y: 'ي', z: 'ز',
};

function transliterateArabicToLatin(text: string): string {
  // Strip diacritics first
  const stripped = text.replace(/[\u064B-\u065F\u0670]/g, '');
  let out = '';
  for (let i = 0; i < stripped.length; i++) {
    const ch = stripped[i];
    if (ARABIC_CHAR_REGEX.test(ch)) {
      const mapped = ARABIC_TO_LATIN_MAP[ch];
      out += mapped !== undefined ? mapped : '';
    } else {
      out += ch;
    }
  }
  return out.replace(/\s{2,}/g, ' ');
}

function transliterateLatinWordToArabic(word: string): string {
  const lower = word.toLowerCase();
  if (EN_TO_AR_WORDS[lower] !== undefined) {
    return EN_TO_AR_WORDS[lower];
  }
  // Keep very short technical unit symbols or single letters readable in Arabic
  let rest = lower;
  let out = '';
  while (rest.length > 0) {
    let matched = false;
    for (const [digraph, ar] of LATIN_TO_ARABIC_DIGRAPHS) {
      if (rest.startsWith(digraph)) {
        out += ar;
        rest = rest.slice(digraph.length);
        matched = true;
        break;
      }
    }
    if (!matched) {
      const ch = rest[0];
      out += LATIN_TO_ARABIC_CHARS[ch] ?? ch;
      rest = rest.slice(1);
    }
  }
  return out;
}

const EN_PHRASE_REGEXES = EN_TO_AR_PHRASES.map(([en, ar]) => ({
  regex: new RegExp(
    `(?<![A-Za-z0-9])${escapeRegExp(en)}(?![A-Za-z0-9])`,
    'gi'
  ),
  replacement: ar,
}));

const AR_PHRASE_REGEXES = AR_TO_EN_PHRASES.map(([ar, en]) => ({
  regex: new RegExp(escapeRegExp(ar), 'g'),
  replacement: en,
}));

/**
 * Strictly localizes any UI text string into the target language:
 * - lang === 'en': converts Arabic-Indic digits -> Western digits, translates Arabic phrases/words,
 *   and guarantees ZERO Arabic characters remain.
 * - lang === 'ar': translates English UI terms/phrases/words into natural Arabic,
 *   converts Western digits -> Arabic-Indic digits (٠-٩), and protects emails/URLs/@handles.
 */
export function localizeTextForLanguage(text: string, lang: SiteLanguage): string {
  if (!text) return text;
  const trimmed = text.trim();
  if (!trimmed) return text;

  const leadingWs = text.slice(0, text.indexOf(trimmed));
  const trailingWs = text.slice(text.indexOf(trimmed) + trimmed.length);

  if (lang === 'en') {
    const westernized = toWesternDigits(trimmed);
    if (!ARABIC_CHAR_REGEX.test(westernized)) {
      return `${leadingWs}${westernized}${trailingWs}`;
    }

    const exact = AR_TO_EN_EXACT[westernized];
    if (exact) {
      return `${leadingWs}${exact}${trailingWs}`;
    }

    let result = mapUnprotectedSegments(westernized, (seg) => {
      let s = seg;
      for (const { regex, replacement } of AR_PHRASE_REGEXES) {
        s = s.replace(regex, replacement);
      }
      if (ARABIC_CHAR_REGEX.test(s)) {
        s = s.replace(/[\u0600-\u06FF\u064B-\u065F]+/g, (token) => {
          const clean = token.replace(/[\u064B-\u065F\u0670]/g, '');
          if (AR_TO_EN_WORDS[clean]) return AR_TO_EN_WORDS[clean];
          if (clean.startsWith('ال') && AR_TO_EN_WORDS[clean.slice(2)]) {
            return AR_TO_EN_WORDS[clean.slice(2)];
          }
          return transliterateArabicToLatin(clean);
        });
      }
      return s.replace(/[،؛؟]/g, (p) => (p === '،' ? ',' : p === '؛' ? ';' : '?'));
    });

    // Final hard safety net: ensure literally zero Arabic codepoints remain
    if (ARABIC_CHAR_REGEX.test(result)) {
      result = transliterateArabicToLatin(result);
    }

    return `${leadingWs}${result.replace(/\s{2,}/g, ' ').trim()}${trailingWs}`;
  }

  // lang === 'ar'
  const exactAr = EN_TO_AR_EXACT[trimmed];
  if (exactAr) {
    return `${leadingWs}${toArabicDigits(exactAr)}${trailingWs}`;
  }

  const transformed = mapUnprotectedSegments(trimmed, (seg) => {
    let s = seg;
    if (/[A-Za-z]/.test(s)) {
      for (const { regex, replacement } of EN_PHRASE_REGEXES) {
        s = s.replace(regex, replacement);
      }
      if (/[A-Za-z]/.test(s)) {
        s = s.replace(LATIN_WORD_REGEX, (word) => transliterateLatinWordToArabic(word));
      }
      s = s.replace(/\s{2,}/g, ' ').trim();
    }
    return s;
  });

  return `${leadingWs}${toArabicDigits(transformed)}${trailingWs}`;
}

/* ── Lossless DOM Text-Node Localizer + MutationObserver ─────────────────── */
const SKIP_TAG_NAMES = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'TEMPLATE',
  'IFRAME',
  'TEXTAREA',
  'INPUT',
  'CODE',
  'PRE',
]);

const sourceTextMap = new WeakMap<Text, string>();
const renderedTextMap = new WeakMap<Text, string>();
const sourceAttrMap = new WeakMap<Element, Record<string, string>>();
const renderedAttrMap = new WeakMap<Element, Record<string, string>>();

function isSkippedElement(el: Element | null): boolean {
  let curr: Element | null = el;
  while (curr) {
    if (SKIP_TAG_NAMES.has(curr.tagName)) return true;
    if (curr.getAttribute('data-lang-raw') === 'true') return true;
    if ((curr as HTMLElement).isContentEditable) return true;
    curr = curr.parentElement;
  }
  return false;
}

function localizeTextNode(node: Text, lang: SiteLanguage): void {
  const parent = node.parentElement;
  if (!parent || isSkippedElement(parent)) return;

  const currentVal = node.nodeValue ?? '';
  if (!currentVal.trim()) return;

  const lastRendered = renderedTextMap.get(node);
  if (lastRendered === undefined || currentVal !== lastRendered) {
    // Either first visit OR React updated the text node to a fresh source string
    sourceTextMap.set(node, currentVal);
  }

  const source = sourceTextMap.get(node) ?? currentVal;
  const nextVal = localizeTextForLanguage(source, lang);

  renderedTextMap.set(node, nextVal);
  if (node.nodeValue !== nextVal) {
    node.nodeValue = nextVal;
  }
}

const LOCALIZED_ATTRS = ['placeholder', 'title'] as const;

function localizeElementAttributes(el: Element, lang: SiteLanguage): void {
  if (isSkippedElement(el)) return;
  let origMap = sourceAttrMap.get(el);
  let lastMap = renderedAttrMap.get(el);

  for (const attr of LOCALIZED_ATTRS) {
    const current = el.getAttribute(attr);
    if (!current || !current.trim()) continue;
    // Don't translate pure email/URL placeholders
    if (
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(current.trim()) ||
      /^https?:\/\//i.test(current.trim())
    ) {
      continue;
    }

    if (!origMap) {
      origMap = {};
      sourceAttrMap.set(el, origMap);
    }
    if (!lastMap) {
      lastMap = {};
      renderedAttrMap.set(el, lastMap);
    }

    if (lastMap[attr] === undefined || current !== lastMap[attr]) {
      origMap[attr] = current;
    }

    const localized = localizeTextForLanguage(origMap[attr], lang);
    lastMap[attr] = localized;
    if (current !== localized) {
      el.setAttribute(attr, localized);
    }
  }
}

export function localizeDomSubtree(root: Node, lang: SiteLanguage): void {
  if (typeof document === 'undefined') return;
  if (root.nodeType === Node.TEXT_NODE) {
    localizeTextNode(root as Text, lang);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let node: Node | null = walker.currentNode;
  while (node) {
    if (node.nodeType === Node.TEXT_NODE) {
      localizeTextNode(node as Text, lang);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      localizeElementAttributes(node as Element, lang);
    }
    node = walker.nextNode();
  }
}

/**
 * Installs a lightweight MutationObserver on document.body that keeps 100% of visible
 * DOM text nodes and digits synchronized with the active SiteLanguage.
 */
export function installDomLanguageObserver(lang: SiteLanguage): () => void {
  if (typeof document === 'undefined' || !document.body) {
    return () => {};
  }

  let isApplying = false;
  let rafId: number | null = null;
  const pendingNodes = new Set<Node>();

  const flush = () => {
    rafId = null;
    if (isApplying) return;
    isApplying = true;
    try {
      pendingNodes.forEach((n) => localizeDomSubtree(n, lang));
      pendingNodes.clear();
    } finally {
      isApplying = false;
    }
  };

  // Initial synchronous pass across document.body
  isApplying = true;
  try {
    localizeDomSubtree(document.body, lang);
  } finally {
    isApplying = false;
  }

  const observer = new MutationObserver((mutations) => {
    if (isApplying) return;
    for (const m of mutations) {
      if (m.type === 'characterData') {
        pendingNodes.add(m.target);
      } else if (m.type === 'childList') {
        m.addedNodes.forEach((added) => pendingNodes.add(added));
      } else if (m.type === 'attributes' && m.target instanceof Element) {
        pendingNodes.add(m.target);
      }
    }
    if (pendingNodes.size > 0 && rafId === null) {
      rafId = window.requestAnimationFrame(flush);
    }
  });

  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['placeholder', 'title'],
  });

  return () => {
    observer.disconnect();
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
    }
  };
}
