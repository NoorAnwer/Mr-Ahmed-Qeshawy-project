import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Type,
  UploadCloud,
  Wand2,
} from 'lucide-react';
import type { SiteContent } from '../lib/siteContent';
import type { ProgramCategory, ProgramItem } from '../lib/data';
import type { PaidCourseItem } from '../lib/mediaLibrary';
import type { LiveCounterConfig } from '../lib/liveCounter';
import {
  BUILT_IN_SITE_SECTIONS,
  DEFAULT_SITE_TYPOGRAPHY,
  SITE_FONTS_AR,
  SITE_FONTS_EN,
  createCustomSectionDraft,
  createQuickCourseBundle,
  isBuiltInSectionVisible,
  moveCustomSection,
  sanitizeCustomSections,
  sanitizeSiteCopyOverrides,
  sanitizeSiteTypography,
  type BuiltInSectionId,
  type CustomSectionAccent,
  type CustomSectionLayout,
  type CustomSectionPlacement,
  type CustomSectionTargetPage,
  type CustomSiteSection,
  type SiteCopyOverrides,
  type SiteFontArId,
  type SiteFontEnId,
  type SiteTypographyConfig,
} from '../lib/siteStudio';
import { uploadImageAssetFile } from '../lib/videoThumbnail';
import { AdminLiveCounterPanel } from './AdminLiveCounterPanel';

export interface AdminSiteStudioPanelProps {
  content: SiteContent;
  isAdmin: boolean;
  saving: boolean;
  liveCounterConfig: LiveCounterConfig;
  liveTickDelta: number;
  onUpdateLiveCounter: (nextConfig: LiveCounterConfig, persistToCloud: boolean) => void;
  onPublishNewCourse: (
    program: ProgramItem,
    paidCourse: PaidCourseItem | null,
    persistToCloud: boolean
  ) => void;
  onSaveStudioGeneral: (
    patch: {
      typography?: SiteTypographyConfig;
      customSections?: CustomSiteSection[];
      copyOverrides?: SiteCopyOverrides;
    },
    persistToCloud: boolean
  ) => void;
  onSaveMediaAssets?: (
    patch: Partial<SiteContent['media']>,
    persistToCloud: boolean
  ) => void;
  onUpdatePaidCourseThumbnail?: (
    courseId: string,
    thumbnailUrl: string,
    persistToCloud: boolean
  ) => void;
  onJumpToView?: (viewId: string) => void;
  onBackToSite: () => void;
}

type StudioTabId = 'new-course' | 'sections' | 'images' | 'typography' | 'counter';

export function AdminSiteStudioPanel({
  content,
  isAdmin,
  saving,
  liveCounterConfig,
  liveTickDelta,
  onUpdateLiveCounter,
  onPublishNewCourse,
  onSaveStudioGeneral,
  onSaveMediaAssets,
  onUpdatePaidCourseThumbnail,
  onJumpToView,
  onBackToSite,
}: AdminSiteStudioPanelProps) {
  const [activeTab, setActiveTab] = useState<StudioTabId>('new-course');
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [imagesFeedback, setImagesFeedback] = useState<string | null>(null);
  const [mediaDraft, setMediaDraft] = useState<SiteContent['media']>(() => ({
    ...content.media,
  }));

  // ── Tab 1: Quick Course Creator State ─────────────────────────────────────
  const [courseTitleAr, setCourseTitleAr] = useState('');
  const [courseTitleEn, setCourseTitleEn] = useState('');
  const [courseCategory, setCourseCategory] = useState<ProgramCategory>('growth');
  const [courseHours, setCourseHours] = useState('10');
  const [courseLessons, setCourseLessons] = useState('24');
  const [courseModules, setCourseModules] = useState('4');
  const [coursePriceUsd, setCoursePriceUsd] = useState('129');
  const [courseSummaryAr, setCourseSummaryAr] = useState('');
  const [courseOutcomesText, setCourseOutcomesText] = useState(
    'تطبيق عملي مباشر على حملات إعلانية حقيقية\nبناء لوحة متابعة ROAS و CAC جاهزة للعملاء'
  );
  const [courseToolsText, setCourseToolsText] = useState(
    'شيت خطة الميزانية\nقالب تدقيق الحساب الإعلاني'
  );
  const [courseCtaAr, setCourseCtaAr] = useState('سجّل في الكورس الآن');
  const [courseThumb, setCourseThumb] = useState('');
  const [courseFeedback, setCourseFeedback] = useState<string | null>(null);

  // ── Tab 2: Custom Sections Builder State ──────────────────────────────────
  const [sectionsDraft, setSectionsDraft] = useState<CustomSiteSection[]>(() =>
    sanitizeCustomSections(content.general.customSections ?? [])
  );
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    () => (content.general.customSections ?? [])[0]?.id ?? null
  );
  const [sectionsFeedback, setSectionsFeedback] = useState<string | null>(null);

  // ── Tab 3: Typography & Site Copy Overrides State ─────────────────────────
  const [typoDraft, setTypoDraft] = useState<SiteTypographyConfig>(() =>
    sanitizeSiteTypography(content.general.typography)
  );
  const [copyDraft, setCopyDraft] = useState<SiteCopyOverrides>(() =>
    sanitizeSiteCopyOverrides(content.general.copyOverrides)
  );
  const [typoFeedback, setTypoFeedback] = useState<string | null>(null);

  const selectedSection = useMemo(
    () => sectionsDraft.find((s) => s.id === selectedSectionId) ?? sectionsDraft[0] ?? null,
    [sectionsDraft, selectedSectionId]
  );

  const handleCreateCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitleAr.trim()) {
      setCourseFeedback('يرجى إدخال اسم الكورس بالعربية أولاً.');
      return;
    }

    const { program, paidCourse } = createQuickCourseBundle({
      titleAr: courseTitleAr,
      titleEn: courseTitleEn || courseTitleAr,
      category: courseCategory,
      durationHours: Number(courseHours) || 8,
      lessonsCount: Number(courseLessons) || 16,
      modulesCount: Number(courseModules) || 4,
      priceUsd: Number(coursePriceUsd) || 99,
      summaryAr:
        courseSummaryAr ||
        'كورس تطبيقي متكامل مضاف مباشرة من استوديو لوحة الإدارة مع أدوات عملية وتكليفات مقيّمة.',
      outcomesAr: courseOutcomesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      toolsIncludedAr: courseToolsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      ctaLabelAr: courseCtaAr,
      thumbnailUrl: courseThumb,
      alsoCreatePaidCard: true,
    });

    onPublishNewCourse(program, paidCourse, isAdmin);
    setCourseFeedback(
      `تمت إضافة ونشر الكورس «${program.title}» مباشرة في صفحة الكورسات (/) وتحديث عداد الساعات والدروس تلقائياً!`
    );
    setCourseTitleAr('');
    setCourseTitleEn('');
    setCourseSummaryAr('');
  };

  const handleAddCustomSection = (targetPage: CustomSectionTargetPage) => {
    const fresh = createCustomSectionDraft({ targetPage });
    const next = [...sectionsDraft, fresh];
    setSectionsDraft(next);
    setSelectedSectionId(fresh.id);
    onSaveStudioGeneral({ customSections: next }, false);
    setSectionsFeedback(
      targetPage === 'courses'
        ? 'تم إنشاء قسم جديد لصفحة الكورسات (/) — عدّل بياناته ثم اضغط «حفظ ونشر الأقسام».'
        : 'تم إنشاء قسم جديد لبورتفوليو م. أحمد القيشاوي (/about) — عدّل بياناته ثم اضغط «حفظ ونشر الأقسام».'
    );
  };

  const updateSelectedSection = (patch: Partial<CustomSiteSection>) => {
    if (!selectedSection) return;
    const next = sectionsDraft.map((s) =>
      s.id === selectedSection.id ? { ...s, ...patch } : s
    );
    setSectionsDraft(next);
    onSaveStudioGeneral({ customSections: next }, false);
  };

  const handleMoveSection = (id: string, dir: 'up' | 'down') => {
    const next = moveCustomSection(sectionsDraft, id, dir);
    setSectionsDraft(next);
    onSaveStudioGeneral({ customSections: next }, false);
  };

  const handleDeleteSection = (id: string) => {
    const next = sectionsDraft.filter((s) => s.id !== id);
    setSectionsDraft(next);
    if (selectedSectionId === id) {
      setSelectedSectionId(next[0]?.id ?? null);
    }
    onSaveStudioGeneral({ customSections: next }, false);
  };

  const handlePublishSections = () => {
    const clean = sanitizeCustomSections(sectionsDraft);
    setSectionsDraft(clean);
    onSaveStudioGeneral({ customSections: clean }, isAdmin);
    setSectionsFeedback('تم حفظ ونشر جميع الأقسام المخصصة مباشرة على الموقع!');
  };

  const handleUpdateTypography = (nextTypo: SiteTypographyConfig, persist: boolean) => {
    const clean = sanitizeSiteTypography(nextTypo);
    setTypoDraft(clean);
    onSaveStudioGeneral({ typography: clean, copyOverrides: copyDraft }, persist);
    if (persist) {
      setTypoFeedback('تم تطبيق وحفظ الخطوط والنصوص المخصصة على كامل الموقع فوراً!');
    }
  };

  const handleSaveCopyAndFonts = () => {
    const cleanTypo = sanitizeSiteTypography(typoDraft);
    const cleanCopy = sanitizeSiteCopyOverrides(copyDraft);
    onSaveStudioGeneral({ typography: cleanTypo, copyOverrides: cleanCopy }, isAdmin);
    setTypoFeedback('تم حفظ الخطوط والتعديلات النصية لجميع الصفحات بنجاح!');
  };

  const handleToggleBuiltInSection = (sectionId: BuiltInSectionId) => {
    const currentHidden = copyDraft.hiddenBuiltInSections ?? [];
    const nextHidden = currentHidden.includes(sectionId)
      ? currentHidden.filter((id) => id !== sectionId)
      : [...currentHidden, sectionId];
    const nextCopy: SiteCopyOverrides = {
      ...copyDraft,
      hiddenBuiltInSections: nextHidden.length > 0 ? nextHidden : undefined,
    };
    setCopyDraft(nextCopy);
    onSaveStudioGeneral({ copyOverrides: sanitizeSiteCopyOverrides(nextCopy) }, isAdmin);
    setSectionsFeedback('تم تحديث ظهور أقسام الموقع الأساسية فوراً!');
  };

  const handleUploadImageForSlot = async (
    slotKey: string,
    file: File,
    onSuccess: (url: string) => void
  ) => {
    setUploadingSlot(slotKey);
    try {
      const url = await uploadImageAssetFile(file);
      onSuccess(url);
      setImagesFeedback('تم رفع الصورة بنجاح وتطبيقها في الاستوديو!');
    } catch (err) {
      setImagesFeedback(
        err instanceof Error ? err.message : 'تعذر رفع الصورة. يرجى اختيار ملف PNG/JPG/WebP.'
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const handlePublishSiteImages = () => {
    onSaveMediaAssets?.(mediaDraft, isAdmin);
    setImagesFeedback('تم حفظ ونشر جميع صور وأغلفة الموقع مباشرة!');
  };

  const handleResetTypographyAndCopy = () => {
    setTypoDraft({ ...DEFAULT_SITE_TYPOGRAPHY });
    setCopyDraft({});
    onSaveStudioGeneral(
      { typography: { ...DEFAULT_SITE_TYPOGRAPHY }, copyOverrides: {} },
      isAdmin
    );
    setTypoFeedback('تمت استعادة الخطوط والنصوص الافتراضية للموقع.');
  };

  return (
    <div
      data-testid="admin-site-studio-panel"
      className="flex flex-col gap-5"
    >
      {/* Top Studio Header & Sub-Navigation */}
      <section className="cb-pane p-5 max-sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--cb-line)] pb-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-500">
              <Wand2 size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-[16px] font-bold">
                Full No-Code Site Studio · استوديو التحكم الكامل في الموقع
              </h2>
              <p className="cb-muted text-[12px]">
                أضف كورسات جديدة لصفحة الكورسات (/)، أنشئ أقساماً جديدة في الكورسات أو البورتفوليو، غيّر الخطوط والنصوص، وتحكم بالعداد المباشر والبث بدون كتابة كود.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToSite}
            className="cb-btn cb-btn-sm"
          >
            <Eye size={13} aria-hidden="true" />
            <span>Preview Live Site</span>
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Site Studio Modules"
          className="mt-4 flex flex-wrap gap-2"
        >
          {(
            [
              {
                id: 'new-course' as const,
                label: 'Add Course to (/) · إضافة كورس جديد',
                icon: BookOpen,
              },
              {
                id: 'sections' as const,
                label: `Sections Manager (${sectionsDraft.length}) · إدارة الأقسام`,
                icon: Layers,
              },
              {
                id: 'images' as const,
                label: 'Site Images & Covers · صور وأغلفة الموقع',
                icon: ImageIcon,
              },
              {
                id: 'typography' as const,
                label: 'Fonts & Site Copy · الخطوط والنصوص',
                icon: Type,
              },
              {
                id: 'counter' as const,
                label: 'Live & Streaming Counter · العداد والبث',
                icon: Activity,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`studio-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`cb-btn cb-btn-sm ${
                  active ? 'cb-btn-ink' : ''
                }`}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          SUB-TAB 1: QUICK COURSE CREATOR (PUBLISH DIRECTLY TO `/` COURSES HUB)
         ==================================================================== */}
      {activeTab === 'new-course' && (
        <section
          data-testid="studio-new-course-section"
          className="cb-pane p-5 max-sm:p-4"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-bold">
                إضافة كورس جديد بالكامل على صفحة الكورسات (/)
              </h3>
              <p className="cb-muted text-[12px]">
                يظهر الكورس فوراً في مكتبة الكورسات التفاعلية على الصفحة الرئيسية (/) وتُضاف ساعاته ودروسه تلقائياً إلى العداد المباشر.
              </p>
            </div>
            <span className="font-mono-num rounded-full bg-emerald-500/12 px-3 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              Active Programs: {content.courses.programs.length}
            </span>
          </div>

          <form
            onSubmit={handleCreateCourseSubmit}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                عنوان الكورس (بالعربية) *
              </span>
              <input
                type="text"
                required
                data-testid="studio-course-title-ar"
                value={courseTitleAr}
                onChange={(e) => setCourseTitleAr(e.target.value)}
                placeholder="مثال: دبلومة إعلانات TikTok & Meta للمتاجر"
                className="cb-input"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                Course Title (English)
              </span>
              <input
                type="text"
                data-testid="studio-course-title-en"
                value={courseTitleEn}
                onChange={(e) => setCourseTitleEn(e.target.value)}
                placeholder="e.g. TikTok & Meta E-Commerce Ads Bootcamp"
                className="cb-input"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                التصنيف · Category
              </span>
              <select
                data-testid="studio-course-category"
                value={courseCategory}
                onChange={(e) => setCourseCategory(e.target.value as ProgramCategory)}
                className="cb-input"
              >
                <option value="growth">التسويق الرقمي ونمو المبيعات (Growth)</option>
                <option value="pmo">إدارة المشاريع ومكاتب PMO</option>
                <option value="branding">صناعة المحتوى والبراند (Branding)</option>
                <option value="mentorship">التوجيه الفردي 1:1 (Mentorship)</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <label className="block">
                <span className="cb-muted mb-1 block text-[11px] font-semibold">
                  الساعات (h)
                </span>
                <input
                  type="number"
                  min={1}
                  max={200}
                  data-testid="studio-course-hours"
                  value={courseHours}
                  onChange={(e) => setCourseHours(e.target.value)}
                  className="cb-input font-mono-num text-center"
                />
              </label>
              <label className="block">
                <span className="cb-muted mb-1 block text-[11px] font-semibold">
                  الدروس
                </span>
                <input
                  type="number"
                  min={2}
                  max={300}
                  data-testid="studio-course-lessons"
                  value={courseLessons}
                  onChange={(e) => setCourseLessons(e.target.value)}
                  className="cb-input font-mono-num text-center"
                />
              </label>
              <label className="block">
                <span className="cb-muted mb-1 block text-[11px] font-semibold">
                  الوحدات
                </span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={courseModules}
                  onChange={(e) => setCourseModules(e.target.value)}
                  className="cb-input font-mono-num text-center"
                />
              </label>
              <label className="block">
                <span className="cb-muted mb-1 block text-[11px] font-semibold">
                  السعر (USD)
                </span>
                <input
                  type="number"
                  min={0}
                  max={25000}
                  data-testid="studio-course-price"
                  value={coursePriceUsd}
                  onChange={(e) => setCoursePriceUsd(e.target.value)}
                  className="cb-input font-mono-num text-center"
                />
              </label>
            </div>

            <label className="block md:col-span-2">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                وصف الكورس المختصر (يظهر في بطاقة الكورس)
              </span>
              <textarea
                rows={2}
                data-testid="studio-course-summary"
                value={courseSummaryAr}
                onChange={(e) => setCourseSummaryAr(e.target.value)}
                placeholder="اشرح مخرجات الكورس العملية وما سيبنيه الطالب خلال المسار..."
                className="cb-input py-2"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                أهم المخرجات (سطر لكل مخرج)
              </span>
              <textarea
                rows={3}
                value={courseOutcomesText}
                onChange={(e) => setCourseOutcomesText(e.target.value)}
                className="cb-input py-2 text-xs"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                الأدوات والقوالب المرفقة (سطر لكل أداة)
              </span>
              <textarea
                rows={3}
                value={courseToolsText}
                onChange={(e) => setCourseToolsText(e.target.value)}
                className="cb-input py-2 text-xs"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                نص زر التسجيل (CTA)
              </span>
              <input
                type="text"
                value={courseCtaAr}
                onChange={(e) => setCourseCtaAr(e.target.value)}
                className="cb-input"
              />
            </label>

            <div className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                صورة غلاف الكورس (رفع مباشر أو رابط)
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={courseThumb}
                  onChange={(e) => setCourseThumb(e.target.value)}
                  placeholder="https://... أو اضغط رفع صورة"
                  className="cb-input flex-1"
                />
                <label className="cb-btn cb-btn-sm shrink-0 cursor-pointer">
                  <UploadCloud size={14} aria-hidden="true" />
                  <span>{uploadingSlot === 'new-course' ? '…' : 'Upload Cover'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        void handleUploadImageForSlot('new-course', f, (url) =>
                          setCourseThumb(url)
                        );
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cb-line)] pt-4 md:col-span-2">
              {courseFeedback ? (
                <p
                  data-testid="studio-course-feedback"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400"
                >
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>{courseFeedback}</span>
                </p>
              ) : (
                <span className="cb-muted text-xs">
                  سيُضاف الكورس إلى صفحة الكورسات (/) ويُحدّث العداد المباشر فوراً.
                </span>
              )}

              <button
                type="submit"
                disabled={saving}
                data-testid="studio-publish-course-btn"
                className="cb-btn cb-btn-emerald"
              >
                <Plus size={15} aria-hidden="true" />
                <span>
                  {saving ? 'جاري النشر…' : 'إضافة ونشر الكورس على صفحة الكورسات (/)'}
                </span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ====================================================================
          SUB-TAB 2: NO-CODE CUSTOM SECTIONS BUILDER (`/` AND `/about`)
         ==================================================================== */}
      {activeTab === 'sections' && (
        <div className="flex flex-col gap-4">
          {/* Built-In Website Sections Show/Hide Manager */}
          <section
            data-testid="studio-builtin-sections-manager"
            className="cb-pane p-4"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold">
                  التحكم في إظهار أو إخفاء الأقسام الأساسية بالموقع
                </h3>
                <p className="cb-muted text-xs">
                  أخفِ أو أظهر أي قسم رئيسي في صفحة الكورسات (/) بضغطة واحدة بدون كود.
                </p>
              </div>
              {onJumpToView && (
                <button
                  type="button"
                  onClick={() => onJumpToView('pricing')}
                  className="cb-btn cb-btn-sm"
                >
                  <CreditCard size={13} aria-hidden="true" />
                  <span>تعديل الباقات والأسعار</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {BUILT_IN_SITE_SECTIONS.map((sec) => {
                const visible = isBuiltInSectionVisible(copyDraft, sec.id);
                return (
                  <div
                    key={sec.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{sec.labelAr}</p>
                      <p className="cb-muted truncate text-[10px]">{sec.labelEn}</p>
                    </div>
                    <button
                      type="button"
                      data-testid={`toggle-builtin-section-${sec.id}`}
                      onClick={() => handleToggleBuiltInSection(sec.id)}
                      className={`cb-btn cb-btn-sm shrink-0 text-[11px] ${
                        visible ? 'cb-btn-emerald' : ''
                      }`}
                    >
                      {visible ? <Eye size={12} /> : <EyeOff size={12} />}
                      <span>{visible ? 'Visible' : 'Hidden'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section
            data-testid="studio-sections-builder"
            className="grid grid-cols-1 gap-4 lg:grid-cols-12"
          >
          {/* Left Column: Section List + Add Buttons */}
          <div className="cb-pane flex flex-col gap-3 p-4 lg:col-span-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold">
                الأقسام المخصصة ({sectionsDraft.length})
              </h3>
              <button
                type="button"
                data-testid="studio-save-sections-btn"
                disabled={saving}
                onClick={handlePublishSections}
                className="cb-btn cb-btn-emerald cb-btn-sm"
              >
                <Save size={13} aria-hidden="true" />
                <span>حفظ ونشر الأقسام</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <button
                type="button"
                data-testid="studio-add-courses-section-btn"
                onClick={() => handleAddCustomSection('courses')}
                className="cb-btn cb-btn-sm justify-center"
              >
                <Plus size={13} aria-hidden="true" />
                <span>+ سكشن جديد في صفحة الكورسات (/)</span>
              </button>
              <button
                type="button"
                data-testid="studio-add-about-section-btn"
                onClick={() => handleAddCustomSection('about')}
                className="cb-btn cb-btn-sm justify-center"
              >
                <Plus size={13} aria-hidden="true" />
                <span>+ سكشن جديد في بورتفوليو م. أحمد (/about)</span>
              </button>
            </div>

            {sectionsFeedback && (
              <p
                data-testid="studio-sections-feedback"
                className="rounded-xl bg-emerald-500/10 px-3 py-2 text-[11.5px] font-semibold text-emerald-600 dark:text-emerald-400"
              >
                {sectionsFeedback}
              </p>
            )}

            <div className="flex flex-col gap-2">
              {sectionsDraft.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--cb-line)] p-5 text-center text-xs cb-muted">
                  لا توجد أقسام مخصصة بعد. اضغط على أحد الزرين بالأعلى لإضافة قسم جديد لصفحة الكورسات أو البورتفوليو فوراً.
                </div>
              ) : (
                sectionsDraft.map((sec, idx) => {
                  const isSel = selectedSection?.id === sec.id;
                  return (
                    <div
                      key={sec.id}
                      className={`rounded-xl border p-3 transition-colors ${
                        isSel
                          ? 'border-[var(--cb-primary)] bg-[var(--cb-primary-soft)]'
                          : 'border-[var(--cb-line)] bg-[var(--cb-surface-2)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedSectionId(sec.id)}
                        className="w-full cursor-pointer text-start"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold">
                            {sec.titleAr || sec.titleEn}
                          </span>
                          <span className="font-mono-num shrink-0 rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-bold uppercase dark:bg-white/10">
                            {sec.targetPage === 'courses' ? '/' : '/about'}
                          </span>
                        </div>
                        <p className="cb-muted mt-1 text-[10.5px]">
                          {sec.placement} · {sec.layout} ·{' '}
                          {sec.visible ? 'Visible' : 'Hidden'}
                        </p>
                      </button>

                      <div className="mt-2 flex items-center justify-end gap-1 border-t border-[var(--cb-line)] pt-2">
                        <button
                          type="button"
                          aria-label="Move section up"
                          disabled={idx === 0}
                          onClick={() => handleMoveSection(sec.id, 'up')}
                          className="cb-btn cb-btn-sm px-2 py-1 disabled:opacity-40"
                        >
                          <ArrowUp size={11} />
                        </button>
                        <button
                          type="button"
                          aria-label="Move section down"
                          disabled={idx === sectionsDraft.length - 1}
                          onClick={() => handleMoveSection(sec.id, 'down')}
                          className="cb-btn cb-btn-sm px-2 py-1 disabled:opacity-40"
                        >
                          <ArrowDown size={11} />
                        </button>
                        <button
                          type="button"
                          aria-label="Toggle section visibility"
                          onClick={() => {
                            const next = sectionsDraft.map((item) =>
                              item.id === sec.id
                                ? { ...item, visible: !item.visible }
                                : item
                            );
                            setSectionsDraft(next);
                            onSaveStudioGeneral({ customSections: next }, false);
                          }}
                          className="cb-btn cb-btn-sm px-2 py-1"
                        >
                          {sec.visible ? <Eye size={11} /> : <EyeOff size={11} />}
                        </button>
                        <button
                          type="button"
                          aria-label="Delete section"
                          onClick={() => handleDeleteSection(sec.id)}
                          className="cb-btn cb-btn-sm px-2 py-1 text-rose-500"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Live Section Editor */}
          <div className="cb-pane p-5 lg:col-span-8">
            {!selectedSection ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center text-center">
                <Sparkles className="mb-2 h-7 w-7 text-emerald-500" aria-hidden="true" />
                <p className="text-sm font-bold">اختر قسماً أو أنشئ قسماً جديداً للتعديل</p>
                <p className="cb-muted mt-1 max-w-md text-xs">
                  يمكنك إضافة سكشن لكورس جديد، عرض حصري، شبكة مميزات، أو إنجاز استشاري في بورتفوليو م. أحمد القيشاوي وتحديد مكانه ولونه بدون كود.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    الصفحة المستهدفة · Target Page
                  </span>
                  <select
                    data-testid="studio-section-target-select"
                    value={selectedSection.targetPage}
                    onChange={(e) =>
                      updateSelectedSection({
                        targetPage: e.target.value as CustomSectionTargetPage,
                      })
                    }
                    className="cb-input text-xs"
                  >
                    <option value="courses">صفحة الكورسات والدبلومة (/)</option>
                    <option value="about">بورتفوليو م. أحمد القيشاوي (/about)</option>
                  </select>
                </label>

                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    مكان الظهور · Placement Slot
                  </span>
                  <select
                    data-testid="studio-section-placement-select"
                    value={selectedSection.placement}
                    onChange={(e) =>
                      updateSelectedSection({
                        placement: e.target.value as CustomSectionPlacement,
                      })
                    }
                    className="cb-input text-xs"
                  >
                    <option value="after-hero">بعد الهيرو مباشرة (After Hero)</option>
                    <option value="after-courses">بعد مكتبة الكورسات (After Courses)</option>
                    <option value="before-pricing">قبل الباقات والأسعار (Before Pricing)</option>
                    <option value="before-footer">قبل الفوتر (Before Footer)</option>
                  </select>
                </label>

                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    نمط العرض · Layout Style
                  </span>
                  <select
                    value={selectedSection.layout}
                    onChange={(e) =>
                      updateSelectedSection({
                        layout: e.target.value as CustomSectionLayout,
                      })
                    }
                    className="cb-input text-xs"
                  >
                    <option value="course-spotlight">Course Spotlight · عرض كورس جديد</option>
                    <option value="feature-grid">Feature Grid · شبكة مميزات</option>
                    <option value="announcement-banner">Announcement Banner · بانر إعلان</option>
                    <option value="portfolio-highlight">Portfolio Highlight · إنجاز استشاري</option>
                  </select>
                </label>

                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    اللون المميز · Accent Theme
                  </span>
                  <select
                    value={selectedSection.accent}
                    onChange={(e) =>
                      updateSelectedSection({
                        accent: e.target.value as CustomSectionAccent,
                      })
                    }
                    className="cb-input text-xs"
                  >
                    <option value="emerald">Emerald Growth (#10B981)</option>
                    <option value="sky">Sky Tech (#0EA5E9)</option>
                    <option value="amber">Amber Highlight (#F59E0B)</option>
                    <option value="slate">Slate Minimal (#0F172A)</option>
                  </select>
                </label>

                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    العنوان الرئيسي (عربي)
                  </span>
                  <input
                    type="text"
                    data-testid="studio-section-title-ar"
                    value={selectedSection.titleAr}
                    onChange={(e) => updateSelectedSection({ titleAr: e.target.value })}
                    className="cb-input text-xs"
                  />
                </label>

                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    Main Heading (English)
                  </span>
                  <input
                    type="text"
                    data-testid="studio-section-title-en"
                    value={selectedSection.titleEn}
                    onChange={(e) => updateSelectedSection({ titleEn: e.target.value })}
                    className="cb-input text-xs"
                  />
                </label>

                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    الوصف (عربي)
                  </span>
                  <textarea
                    rows={2}
                    value={selectedSection.descriptionAr}
                    onChange={(e) =>
                      updateSelectedSection({ descriptionAr: e.target.value })
                    }
                    className="cb-input py-2 text-xs"
                  />
                </label>

                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    Description (English)
                  </span>
                  <textarea
                    rows={2}
                    value={selectedSection.descriptionEn}
                    onChange={(e) =>
                      updateSelectedSection({ descriptionEn: e.target.value })
                    }
                    className="cb-input py-2 text-xs"
                  />
                </label>

                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    نقاط القوة / المميزات (عربي — سطر لكل نقطة)
                  </span>
                  <textarea
                    rows={3}
                    value={selectedSection.highlightsAr.join('\n')}
                    onChange={(e) =>
                      updateSelectedSection({
                        highlightsAr: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="cb-input py-2 text-xs"
                  />
                </label>

                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    Highlights (English — one per line)
                  </span>
                  <textarea
                    rows={3}
                    value={selectedSection.highlightsEn.join('\n')}
                    onChange={(e) =>
                      updateSelectedSection({
                        highlightsEn: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="cb-input py-2 text-xs"
                  />
                </label>

                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    نص زر الإجراء (عربي) / CTA (EN)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={selectedSection.ctaLabelAr}
                      onChange={(e) =>
                        updateSelectedSection({ ctaLabelAr: e.target.value })
                      }
                      placeholder="احجز الآن"
                      className="cb-input text-xs"
                    />
                    <input
                      type="text"
                      value={selectedSection.ctaLabelEn}
                      onChange={(e) =>
                        updateSelectedSection({ ctaLabelEn: e.target.value })
                      }
                      placeholder="Reserve Now"
                      className="cb-input text-xs"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    رابط الزر (مثال: #pricing أو /about أو https://...)
                  </span>
                  <input
                    type="text"
                    value={selectedSection.ctaUrl}
                    onChange={(e) => updateSelectedSection({ ctaUrl: e.target.value })}
                    className="cb-input font-mono-num text-xs"
                  />
                </label>

                <div className="block sm:col-span-2">
                  <span className="cb-muted mb-1 block text-[11px] font-semibold">
                    صورة القسم (رفع مباشر أو رابط)
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={selectedSection.imageUrl ?? ''}
                      onChange={(e) =>
                        updateSelectedSection({ imageUrl: e.target.value || undefined })
                      }
                      placeholder="https://... أو اضغط رفع صورة"
                      className="cb-input flex-1 text-xs"
                    />
                    <label className="cb-btn cb-btn-sm shrink-0 cursor-pointer">
                      <UploadCloud size={13} aria-hidden="true" />
                      <span>{uploadingSlot === selectedSection.id ? '…' : 'Upload Image'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            void handleUploadImageForSlot(selectedSection.id, f, (url) =>
                              updateSelectedSection({ imageUrl: url })
                            );
                          }
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
          </section>
        </div>
      )}

      {/* ====================================================================
          SUB-TAB 2.5: SITE IMAGES & COURSE COVERS MANAGER (DIRECT UPLOAD)
         ==================================================================== */}
      {activeTab === 'images' && (
        <section
          data-testid="studio-images-manager"
          className="cb-pane flex flex-col gap-5 p-5 max-sm:p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cb-line)] pb-4">
            <div>
              <h3 className="text-[15px] font-bold">
                إدارة وتغيير جميع صور وأغلفة الموقع والكورسات
              </h3>
              <p className="cb-muted text-xs">
                ارفع صورة جديدة مباشرة من جهازك (PNG / JPG / WebP) أو الصق رابطاً لتحديث صورة الهيرو والبانر وأغلفة الكورسات فوراً.
              </p>
            </div>
            <button
              type="button"
              disabled={saving}
              data-testid="studio-publish-images-btn"
              onClick={handlePublishSiteImages}
              className="cb-btn cb-btn-sm cb-btn-emerald"
            >
              <Save size={14} aria-hidden="true" />
              <span>{saving ? 'جاري النشر…' : 'Save & Publish'}</span>
            </button>
          </div>

          {imagesFeedback && (
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>{imagesFeedback}</span>
            </p>
          )}

          {/* Core Site Images */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(
              [
                {
                  key: 'heroStudio' as const,
                  labelAr: 'الصورة الشخصية الرئيسية (Hero Studio)',
                  labelEn: 'Hero Studio Portrait',
                },
                {
                  key: 'editorialBanner' as const,
                  labelAr: 'بانر الصفحة التحريري (Editorial Banner)',
                  labelEn: 'Editorial Banner Image',
                },
                {
                  key: 'ytAttribution' as const,
                  labelAr: 'غلاف شروحات الميديا باينج الافتراضي',
                  labelEn: 'Default Media Buying Video Cover',
                },
                {
                  key: 'ytCpmCpa' as const,
                  labelAr: 'غلاف شروحات تحليل الحملات والريلز',
                  labelEn: 'Default Campaign Analytics Cover',
                },
              ] as const
            ).map((slot) => (
              <div
                key={slot.key}
                className="flex flex-col gap-3 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold">{slot.labelAr}</p>
                    <p className="cb-muted text-[10px]">{slot.labelEn}</p>
                  </div>
                  <label className="cb-btn cb-btn-sm cursor-pointer">
                    <UploadCloud size={13} aria-hidden="true" />
                    <span>
                      {uploadingSlot === slot.key ? 'Uploading…' : 'Upload Image'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          void handleUploadImageForSlot(slot.key, f, (url) => {
                            const next = { ...mediaDraft, [slot.key]: url };
                            setMediaDraft(next);
                            onSaveMediaAssets?.(next, false);
                          });
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
                <div className="aspect-video overflow-hidden rounded-xl bg-slate-900/20">
                  <img
                    src={mediaDraft[slot.key]}
                    alt={slot.labelEn}
                    className="h-full w-full object-cover"
                  />
                </div>
                <input
                  type="text"
                  className="cb-input h-8 text-xs font-mono-num"
                  value={mediaDraft[slot.key]}
                  onChange={(e) =>
                    setMediaDraft((prev) => ({ ...prev, [slot.key]: e.target.value }))
                  }
                />
              </div>
            ))}
          </div>

          {/* Paid Courses Cover Images */}
          {content.courses.paidCourses.length > 0 && (
            <div className="border-t border-[var(--cb-line)] pt-4">
              <h4 className="mb-3 text-sm font-bold">
                أغلفة الكورسات المدفوعة ({content.courses.paidCourses.length})
              </h4>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {content.courses.paidCourses.map((course) => (
                  <div
                    key={course.id}
                    className="flex flex-col gap-2.5 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] p-3"
                  >
                    <div className="aspect-video overflow-hidden rounded-xl bg-slate-900/20">
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="truncate text-xs font-bold">{course.title}</p>
                    <label className="cb-btn cb-btn-sm justify-center cursor-pointer">
                      <UploadCloud size={13} aria-hidden="true" />
                      <span>
                        {uploadingSlot === course.id ? 'Uploading…' : 'Upload Cover'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            void handleUploadImageForSlot(course.id, f, (url) => {
                              onUpdatePaidCourseThumbnail?.(course.id, url, isAdmin);
                            });
                          }
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ====================================================================
          SUB-TAB 3: GLOBAL FONTS, TYPOGRAPHY & SITE TEXT OVERRIDES
         ==================================================================== */}
      {activeTab === 'typography' && (
        <section
          data-testid="studio-typography-section"
          className="cb-pane flex flex-col gap-5 p-5 max-sm:p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cb-line)] pb-4">
            <div>
              <h3 className="text-[15px] font-bold">
                تخصيص الخطوط، المقاسات، ونصوص الموقع بالكامل (AR / EN)
              </h3>
              <p className="cb-muted text-xs">
                أي تغيير في الخط أو حجم الخط أو النصوص الرئيسية ينعكس فوراً على صفحة الكورسات (/) وبورتفوليو م. أحمد القيشاوي (/about).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="studio-reset-typography-btn"
                onClick={handleResetTypographyAndCopy}
                className="cb-btn cb-btn-sm"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>استعادة الافتراضي</span>
              </button>
              <button
                type="button"
                data-testid="studio-save-typography-btn"
                disabled={saving}
                onClick={handleSaveCopyAndFonts}
                className="cb-btn cb-btn-emerald cb-btn-sm"
              >
                <Save size={13} aria-hidden="true" />
                <span>حفظ الخطوط والنصوص</span>
              </button>
            </div>
          </div>

          {typoFeedback && (
            <p
              data-testid="studio-typography-feedback"
              className="rounded-xl bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400"
            >
              {typoFeedback}
            </p>
          )}

          {/* Font Family & Scale Pickers */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                الخط العربي · Arabic Font
              </span>
              <select
                data-testid="studio-font-ar-select"
                value={typoDraft.fontAr}
                onChange={(e) =>
                  handleUpdateTypography(
                    { ...typoDraft, fontAr: e.target.value as SiteFontArId },
                    false
                  )
                }
                className="cb-input text-xs font-semibold"
              >
                {SITE_FONTS_AR.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.labelAr}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                English Display Font
              </span>
              <select
                data-testid="studio-font-en-select"
                value={typoDraft.fontEn}
                onChange={(e) =>
                  handleUpdateTypography(
                    { ...typoDraft, fontEn: e.target.value as SiteFontEnId },
                    false
                  )
                }
                className="cb-input text-xs font-semibold"
              >
                {SITE_FONTS_EN.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="cb-muted mb-1 flex items-center justify-between text-xs font-semibold">
                <span>حجم الخط العام · Scale</span>
                <span className="font-mono-num text-[var(--cb-primary-ink)]">
                  {typoDraft.fontScalePct}%
                </span>
              </span>
              <input
                type="range"
                min={90}
                max={115}
                step={1}
                data-testid="studio-font-scale-range"
                value={typoDraft.fontScalePct}
                onChange={(e) =>
                  handleUpdateTypography(
                    { ...typoDraft, fontScalePct: Number(e.target.value) },
                    false
                  )
                }
                className="mt-2 w-full accent-emerald-500"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                سماكة العناوين · Heading Weight
              </span>
              <select
                value={typoDraft.headingWeight}
                onChange={(e) =>
                  handleUpdateTypography(
                    {
                      ...typoDraft,
                      headingWeight: e.target.value as '700' | '800' | '900',
                    },
                    false
                  )
                }
                className="cb-input text-xs font-semibold"
              >
                <option value="700">Bold (700)</option>
                <option value="800">ExtraBold (800 · Default)</option>
                <option value="900">Black (900)</option>
              </select>
            </label>
          </div>

          {/* Live Copy Overrides for Navbar, `/` Courses Hero, and `/about` Portfolio */}
          <div className="grid grid-cols-1 gap-4 border-t border-[var(--cb-line)] pt-4 md:grid-cols-2">
            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                اسم العلامة في الهيدر (Brand Name)
              </span>
              <input
                type="text"
                data-testid="studio-copy-brand-name"
                value={copyDraft.brandName ?? ''}
                onChange={(e) =>
                  setCopyDraft((prev) => ({ ...prev, brandName: e.target.value }))
                }
                placeholder="QESHAWY"
                className="cb-input text-xs"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="cb-muted mb-1 block text-xs font-semibold">
                  الشعار الفرعي (عربي)
                </span>
                <input
                  type="text"
                  value={copyDraft.brandSubtitleAr ?? ''}
                  onChange={(e) =>
                    setCopyDraft((prev) => ({
                      ...prev,
                      brandSubtitleAr: e.target.value,
                    }))
                  }
                  placeholder="مختبر النمو الحديث"
                  className="cb-input text-xs"
                />
              </label>
              <label className="block">
                <span className="cb-muted mb-1 block text-xs font-semibold">
                  Brand Subtitle (EN)
                </span>
                <input
                  type="text"
                  value={copyDraft.brandSubtitleEn ?? ''}
                  onChange={(e) =>
                    setCopyDraft((prev) => ({
                      ...prev,
                      brandSubtitleEn: e.target.value,
                    }))
                  }
                  placeholder="Modern Growth Lab"
                  className="cb-input text-xs"
                />
              </label>
            </div>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                عنوان هيرو صفحة الكورسات (عربي)
              </span>
              <input
                type="text"
                data-testid="studio-copy-courses-headline-ar"
                value={copyDraft.coursesHeroHeadlineAr ?? ''}
                onChange={(e) =>
                  setCopyDraft((prev) => ({
                    ...prev,
                    coursesHeroHeadlineAr: e.target.value,
                  }))
                }
                placeholder="تعلّم شراء الإعلانات والنمو بالتطبيق الفعلي لا بالمشاهدة فقط"
                className="cb-input text-xs"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                Courses Page Hero Headline (English)
              </span>
              <input
                type="text"
                data-testid="studio-copy-courses-headline-en"
                value={copyDraft.coursesHeroHeadlineEn ?? ''}
                onChange={(e) =>
                  setCopyDraft((prev) => ({
                    ...prev,
                    coursesHeroHeadlineEn: e.target.value,
                  }))
                }
                placeholder="Master Media Buying & Growth by Real Execution — Not Passive Watching"
                className="cb-input text-xs"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                الوصف الفرعي لهيرو الكورسات (عربي)
              </span>
              <textarea
                rows={2}
                value={copyDraft.coursesHeroSubheadlineAr ?? ''}
                onChange={(e) =>
                  setCopyDraft((prev) => ({
                    ...prev,
                    coursesHeroSubheadlineAr: e.target.value,
                  }))
                }
                placeholder="اتركه فارغاً لاستخدام النص الافتراضي"
                className="cb-input py-2 text-xs"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                Courses Page Subheadline (English)
              </span>
              <textarea
                rows={2}
                value={copyDraft.coursesHeroSubheadlineEn ?? ''}
                onChange={(e) =>
                  setCopyDraft((prev) => ({
                    ...prev,
                    coursesHeroSubheadlineEn: e.target.value,
                  }))
                }
                placeholder="Leave blank to keep default English subheadline"
                className="cb-input py-2 text-xs"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                زر الهيرو الرئيسي (عربي)
              </span>
              <input
                type="text"
                value={copyDraft.coursesHeroPrimaryCtaAr ?? ''}
                onChange={(e) =>
                  setCopyDraft((prev) => ({
                    ...prev,
                    coursesHeroPrimaryCtaAr: e.target.value,
                  }))
                }
                placeholder="عرض الباقات والأسعار"
                className="cb-input text-xs"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                Hero Primary CTA (English)
              </span>
              <input
                type="text"
                value={copyDraft.coursesHeroPrimaryCtaEn ?? ''}
                onChange={(e) =>
                  setCopyDraft((prev) => ({
                    ...prev,
                    coursesHeroPrimaryCtaEn: e.target.value,
                  }))
                }
                placeholder="View Plans & Pricing"
                className="cb-input text-xs"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                عنوان قسم الأسئلة الشائعة (عربي)
              </span>
              <input
                type="text"
                value={copyDraft.faqTitleAr ?? ''}
                onChange={(e) =>
                  setCopyDraft((prev) => ({
                    ...prev,
                    faqTitleAr: e.target.value,
                  }))
                }
                placeholder="الأسئلة الشائعة قبل التسجيل"
                className="cb-input text-xs"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                FAQ Section Title (English)
              </span>
              <input
                type="text"
                value={copyDraft.faqTitleEn ?? ''}
                onChange={(e) =>
                  setCopyDraft((prev) => ({
                    ...prev,
                    faqTitleEn: e.target.value,
                  }))
                }
                placeholder="Frequently Asked Questions"
                className="cb-input text-xs"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                نص الفوتر التعريفي (عربي)
              </span>
              <input
                type="text"
                value={copyDraft.footerTaglineAr ?? ''}
                onChange={(e) =>
                  setCopyDraft((prev) => ({
                    ...prev,
                    footerTaglineAr: e.target.value,
                  }))
                }
                placeholder="اتركه فارغاً للنص الافتراضي"
                className="cb-input text-xs"
              />
            </label>

            <label className="block">
              <span className="cb-muted mb-1 block text-xs font-semibold">
                Footer Tagline (English)
              </span>
              <input
                type="text"
                value={copyDraft.footerTaglineEn ?? ''}
                onChange={(e) =>
                  setCopyDraft((prev) => ({
                    ...prev,
                    footerTaglineEn: e.target.value,
                  }))
                }
                placeholder="Leave blank for default tagline"
                className="cb-input text-xs"
              />
            </label>
          </div>
        </section>
      )}

      {/* ====================================================================
          SUB-TAB 4: LIVE & STREAMING COUNTER CONTROL
         ==================================================================== */}
      {activeTab === 'counter' && (
        <AdminLiveCounterPanel
          content={content}
          config={liveCounterConfig}
          liveTickDelta={liveTickDelta}
          saving={saving}
          isAdmin={isAdmin}
          onUpdateConfig={onUpdateLiveCounter}
        />
      )}
    </div>
  );
}
