import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  CheckSquare,
  CloudUpload,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Film,
  GraduationCap,
  Layers,
  ListChecks,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  LESSON_STATUS_LABELS,
  MILESTONE_STATUS_LABELS,
  PLATFORM_MODULE_IDS,
  buildDiplomaCsv,
  buildDiplomaJson,
  cloneDefaultDiploma,
  computeDiplomaStats,
  filterDiplomaModulesAndLessons,
  generateNextLessonId,
  recomputeModuleTotals,
  reorderArrayItem,
  sanitizeDiplomaData,
  sanitizeLessonVideoUrl,
  type BusinessCase,
  type GraduationCriterion,
  type Lesson,
  type LessonStatus,
  type MilestoneStatus,
  type Module,
  type QeshStep,
  type SmartMarketerDiplomaData,
} from '../data/smartMarketerDiploma';

type DiplomaTabId =
  | 'overview'
  | 'modules'
  | 'lessons'
  | 'roadmap'
  | 'rubric';

export interface AdminDiplomaPanelProps {
  isAdmin: boolean;
  diplomaData: SmartMarketerDiplomaData;
  onApplyLocalDiploma: (next: SmartMarketerDiplomaData) => void;
  onSaveDiploma: (next: SmartMarketerDiplomaData) => Promise<void>;
  onRequestSignIn: () => void;
  onToast: (message: string) => void;
}

function triggerFileDownload(
  content: string,
  filename: string,
  mimeType: string
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const AdminDiplomaPanel: React.FC<AdminDiplomaPanelProps> = ({
  isAdmin,
  diplomaData,
  onApplyLocalDiploma,
  onSaveDiploma,
  onRequestSignIn,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<DiplomaTabId>('overview');
  const [savingCloud, setSavingCloud] = useState(false);

  // Module editor modal state
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [isAddingModule, setIsAddingModule] = useState(false);
  const [confirmDeleteModule, setConfirmDeleteModule] = useState<Module | null>(
    null
  );

  // Lessons tab filters & selection
  const [lessonSearch, setLessonSearch] = useState('');
  const [lessonModuleFilter, setLessonModuleFilter] = useState<number | 'all'>(
    'all'
  );
  const [lessonPartFilter, setLessonPartFilter] = useState<1 | 2 | 'all'>('all');
  const [lessonStatusFilter, setLessonStatusFilter] = useState<
    LessonStatus | 'all'
  >('all');
  const [lessonPreviewOnly, setLessonPreviewOnly] = useState(false);
  const [selectedLessonIds, setSelectedLessonIds] = useState<string[]>([]);
  const [bulkStatusTarget, setBulkStatusTarget] =
    useState<LessonStatus>('recorded');

  // Lesson slide-over editor modal state
  const [editingLesson, setEditingLesson] = useState<{
    lesson: Lesson;
    isNew: boolean;
  } | null>(null);
  const [confirmDeleteLesson, setConfirmDeleteLesson] = useState<{
    moduleId: number;
    lesson: Lesson;
  } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Rubric & QESH local draft state
  const [qeshDraft, setQeshDraft] = useState<QeshStep[]>(diplomaData.qeshSteps);
  const [casesDraft, setCasesDraft] = useState<BusinessCase[]>(
    diplomaData.businessCases
  );
  const [rubricDraft, setRubricDraft] = useState<GraduationCriterion[]>(
    diplomaData.graduationCriteria
  );

  // Keep draft synced when reset happens
  React.useEffect(() => {
    setQeshDraft(diplomaData.qeshSteps);
    setCasesDraft(diplomaData.businessCases);
    setRubricDraft(diplomaData.graduationCriteria);
  }, [
    diplomaData.qeshSteps,
    diplomaData.businessCases,
    diplomaData.graduationCriteria,
  ]);

  const stats = useMemo(() => computeDiplomaStats(diplomaData), [diplomaData]);

  const commitDiploma = (
    updater: (prev: SmartMarketerDiplomaData) => SmartMarketerDiplomaData,
    toastMsg?: string
  ) => {
    const updated = sanitizeDiplomaData(updater(diplomaData));
    onApplyLocalDiploma(updated);
    if (toastMsg) onToast(toastMsg);
    if (isAdmin) {
      void onSaveDiploma(updated).catch((err) => {
        console.warn('Cloud diploma auto-sync failed:', err);
      });
    }
  };

  const handleManualCloudSync = async () => {
    if (!isAdmin) {
      onRequestSignIn();
      return;
    }
    setSavingCloud(true);
    try {
      await onSaveDiploma(diplomaData);
      onToast('Smart Marketer Diploma synced to Firestore.');
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Failed to sync diploma to cloud.'
      );
    } finally {
      setSavingCloud(false);
    }
  };

  // Filtered lessons list
  const filteredModulesForLessons = useMemo(
    () =>
      filterDiplomaModulesAndLessons(diplomaData.modules, {
        search: lessonSearch,
        moduleId: lessonModuleFilter,
        part: lessonPartFilter,
        status: lessonStatusFilter,
        freePreviewOnly: lessonPreviewOnly,
      }),
    [
      diplomaData.modules,
      lessonSearch,
      lessonModuleFilter,
      lessonPartFilter,
      lessonStatusFilter,
      lessonPreviewOnly,
    ]
  );

  const flatFilteredLessons = useMemo(
    () =>
      filteredModulesForLessons.flatMap((mod) =>
        mod.lessons.map((lesson) => ({ mod, lesson }))
      ),
    [filteredModulesForLessons]
  );

  const chartData = useMemo(
    () =>
      diplomaData.modules.map((mod) => ({
        code: mod.code,
        name: mod.titleEn,
        durationMin: mod.durationMin,
        lessons: mod.lessons.length,
        isPlatform: (PLATFORM_MODULE_IDS as readonly number[]).includes(mod.id),
      })),
    [diplomaData.modules]
  );

  /* ── Module CRUD handlers ──────────────────────────────────────────────── */
  const handleToggleModulePublish = (modId: number) => {
    commitDiploma(
      (prev) => ({
        ...prev,
        modules: prev.modules.map((m) =>
          m.id === modId ? { ...m, isPublished: !m.isPublished } : m
        ),
      }),
      'Module visibility updated.'
    );
  };

  const handleReorderModule = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= diplomaData.modules.length) return;
    commitDiploma(
      (prev) => ({
        ...prev,
        modules: reorderArrayItem(prev.modules, index, target),
      }),
      'Module order updated.'
    );
  };

  const handleSaveModuleForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingModule) return;
    if (isAddingModule) {
      commitDiploma(
        (prev) => ({
          ...prev,
          modules: [...prev.modules, recomputeModuleTotals(editingModule)],
        }),
        `Added Module ${editingModule.code}.`
      );
    } else {
      commitDiploma(
        (prev) => ({
          ...prev,
          modules: prev.modules.map((m) =>
            m.id === editingModule.id ? recomputeModuleTotals(editingModule) : m
          ),
        }),
        `Saved Module ${editingModule.code}.`
      );
    }
    setEditingModule(null);
    setIsAddingModule(false);
  };

  const handleDeleteModuleConfirmed = () => {
    if (!confirmDeleteModule) return;
    const delId = confirmDeleteModule.id;
    commitDiploma(
      (prev) => ({
        ...prev,
        modules: prev.modules.filter((m) => m.id !== delId),
      }),
      `Deleted Module ${confirmDeleteModule.code}.`
    );
    setConfirmDeleteModule(null);
  };

  /* ── Lesson CRUD & Bulk handlers ───────────────────────────────────────── */
  const updateLessonInline = (
    moduleId: number,
    lessonId: string,
    patch: Partial<Lesson>,
    toastMsg?: string
  ) => {
    commitDiploma(
      (prev) => ({
        ...prev,
        modules: prev.modules.map((m) => {
          if (m.id !== moduleId) return m;
          return recomputeModuleTotals({
            ...m,
            lessons: m.lessons.map((l) =>
              l.id === lessonId ? { ...l, ...patch } : l
            ),
          });
        }),
      }),
      toastMsg
    );
  };

  const handleReorderLesson = (
    moduleId: number,
    lessonId: string,
    dir: -1 | 1
  ) => {
    commitDiploma((prev) => ({
      ...prev,
      modules: prev.modules.map((m) => {
        if (m.id !== moduleId) return m;
        const idx = m.lessons.findIndex((l) => l.id === lessonId);
        if (idx < 0) return m;
        return {
          ...m,
          lessons: reorderArrayItem(m.lessons, idx, idx + dir),
        };
      }),
    }));
  };

  const handleDuplicateLesson = (moduleId: number, lesson: Lesson) => {
    const nextId = generateNextLessonId(diplomaData.modules);
    const copy: Lesson = {
      ...lesson,
      id: nextId,
      titleEn: `${lesson.titleEn} (Copy)`,
      titleAr: `${lesson.titleAr} (نسخة)`,
      isFreePreview: false,
    };
    commitDiploma(
      (prev) => ({
        ...prev,
        modules: prev.modules.map((m) => {
          if (m.id !== moduleId) return m;
          const idx = m.lessons.findIndex((l) => l.id === lesson.id);
          const nextLessons = [...m.lessons];
          nextLessons.splice(idx + 1, 0, copy);
          return recomputeModuleTotals({ ...m, lessons: nextLessons });
        }),
      }),
      `Duplicated lesson as #${nextId}.`
    );
  };

  const handleSaveLessonSlideOver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLesson) return;
    const { lesson, isNew } = editingLesson;
    const cleanLesson: Lesson = {
      ...lesson,
      videoUrl: sanitizeLessonVideoUrl(lesson.videoUrl),
      durationMin: Math.max(1, Math.min(180, Number(lesson.durationMin) || 8)),
    };

    commitDiploma(
      (prev) => ({
        ...prev,
        modules: prev.modules.map((m) => {
          if (m.id !== cleanLesson.moduleId) return m;
          if (isNew) {
            return recomputeModuleTotals({
              ...m,
              lessons: [...m.lessons, cleanLesson],
            });
          }
          return recomputeModuleTotals({
            ...m,
            lessons: m.lessons.map((l) =>
              l.id === cleanLesson.id ? cleanLesson : l
            ),
          });
        }),
      }),
      isNew
        ? `Added lesson #${cleanLesson.id}.`
        : `Updated lesson #${cleanLesson.id}.`
    );
    setEditingLesson(null);
  };

  const handleDeleteLessonConfirmed = () => {
    if (!confirmDeleteLesson) return;
    const { moduleId, lesson } = confirmDeleteLesson;
    commitDiploma(
      (prev) => ({
        ...prev,
        modules: prev.modules.map((m) => {
          if (m.id !== moduleId) return m;
          return recomputeModuleTotals({
            ...m,
            lessons: m.lessons.filter((l) => l.id !== lesson.id),
          });
        }),
      }),
      `Deleted lesson #${lesson.id}.`
    );
    setSelectedLessonIds((prev) => prev.filter((id) => id !== lesson.id));
    setConfirmDeleteLesson(null);
  };

  const handleBulkAction = (
    action: 'publish' | 'unpublish' | 'status'
  ) => {
    if (selectedLessonIds.length === 0) return;
    const idSet = new Set(selectedLessonIds);
    commitDiploma(
      (prev) => ({
        ...prev,
        modules: prev.modules.map((m) => ({
          ...m,
          lessons: m.lessons.map((l) => {
            if (!idSet.has(l.id)) return l;
            if (action === 'publish') return { ...l, isPublished: true };
            if (action === 'unpublish') return { ...l, isPublished: false };
            return { ...l, status: bulkStatusTarget };
          }),
        })),
      }),
      `Applied bulk update to ${selectedLessonIds.length} lessons.`
    );
    setSelectedLessonIds([]);
  };

  const handleResetToOfficialV1 = () => {
    const fresh = cloneDefaultDiploma();
    onApplyLocalDiploma(fresh);
    if (isAdmin) {
      void onSaveDiploma(fresh).catch(() => {});
    }
    setConfirmResetOpen(false);
    setSelectedLessonIds([]);
    onToast('Reset to Official Smart Marketer Diploma Roadmap V1.0 (10 modules · 107 lessons).');
  };

  /* ── Roadmap & Checklist handlers ──────────────────────────────────────── */
  const handleMilestoneStatusChange = (
    milestoneId: string,
    status: MilestoneStatus
  ) => {
    commitDiploma(
      (prev) => ({
        ...prev,
        productionRoadmap: prev.productionRoadmap.map((m) =>
          m.id === milestoneId ? { ...m, status } : m
        ),
      }),
      'Production milestone updated.'
    );
  };

  const handleToggleReadiness = (itemId: string) => {
    commitDiploma((prev) => ({
      ...prev,
      readinessChecklist: prev.readinessChecklist.map((r) =>
        r.id === itemId ? { ...r, completed: !r.completed } : r
      ),
    }));
  };

  /* ── Rubric / QESH / Business Cases Save ───────────────────────────────── */
  const draftWeightsSum = rubricDraft.reduce(
    (s, c) => s + (Number(c.weightPercent) || 0),
    0
  );
  const draftWeightsValid = draftWeightsSum === 100;

  const handleSaveRubricTab = () => {
    if (!draftWeightsValid) {
      onToast(
        `Graduation criteria weights must sum to 100% (currently ${draftWeightsSum}%).`
      );
      return;
    }
    commitDiploma(
      (prev) => ({
        ...prev,
        qeshSteps: qeshDraft,
        businessCases: casesDraft,
        graduationCriteria: rubricDraft,
      }),
      'Saved QESH steps, Business Cases, and Graduation Rubric.'
    );
  };

  const tabs: Array<{ id: DiplomaTabId; label: string; icon: React.ElementType }> = [
    { id: 'overview', label: 'Overview & KPIs', icon: BarChart3 },
    { id: 'modules', label: `Modules (${stats.totalModules})`, icon: Layers },
    { id: 'lessons', label: `Lessons (${stats.totalLessons})`, icon: BookOpen },
    { id: 'roadmap', label: 'Production Roadmap (Dec 2026)', icon: CalendarDays },
    { id: 'rubric', label: 'QESH, Cases & Rubric', icon: Award },
  ];

  return (
    <div className="flex flex-col gap-4" data-testid="admin-diploma-panel">
      {/* Header Bar */}
      <div className="cb-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
            style={{ backgroundColor: '#10B981' }}
          >
            <GraduationCap size={20} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-[var(--cb-text)]">
                دبلومة المسوق الذكي — Smart Marketer Diploma
              </h2>
              <span className="font-mono-num rounded-md bg-[var(--cb-well)] px-2 py-0.5 text-[11px] font-semibold text-[var(--cb-muted)]">
                {diplomaData.version}
              </span>
            </div>
            <p className="text-xs text-[var(--cb-muted)]">
              Single source of truth connected live to public #curriculum ·{' '}
              <span className="font-mono-num">
                {stats.totalModules} modules · {stats.totalLessons} lessons ·{' '}
                {stats.totalHours}h ({stats.totalDurationMin}m)
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              triggerFileDownload(
                buildDiplomaJson(diplomaData),
                'smart-marketer-diploma-v1.json',
                'application/json;charset=utf-8'
              )
            }
            className="cb-btn cb-btn-sm"
          >
            <Download size={14} />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() =>
              triggerFileDownload(
                buildDiplomaCsv(diplomaData),
                'smart-marketer-diploma-v1.csv',
                'text/csv;charset=utf-8'
              )
            }
            className="cb-btn cb-btn-sm"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            data-testid="diploma-reset-btn"
            onClick={() => setConfirmResetOpen(true)}
            className="cb-btn cb-btn-sm"
          >
            <RotateCcw size={14} />
            <span>Reset V1.0</span>
          </button>
          <button
            type="button"
            disabled={savingCloud}
            onClick={handleManualCloudSync}
            className="cb-btn cb-btn-ink cb-btn-sm"
          >
            <CloudUpload size={14} />
            <span>
              {savingCloud
                ? 'Syncing…'
                : isAdmin
                  ? 'Sync to Cloud'
                  : 'Sign In to Cloud Sync'}
            </span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs Navigation */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`diploma-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`cb-btn cb-btn-sm ${active ? 'cb-btn-ink' : ''}`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── TAB 1: OVERVIEW & KPIs ─────────────────────────────────────────── */}
      {activeTab === 'overview' && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: 'Total Modules / Published',
                val: `${stats.totalModules} / ${stats.publishedModules}`,
                sub: 'All 10 official modules live',
                color: '#10B981',
              },
              {
                label: 'Total Lessons / Published',
                val: `${stats.totalLessons} / ${stats.publishedLessons}`,
                sub: `${stats.freePreviewCount} free preview lesson(s)`,
                color: '#0EA5E9',
              },
              {
                label: 'Total Runtime / Platforms',
                val: `${stats.totalHours}h / ${stats.platformsHours}h`,
                sub: `${stats.totalDurationMin}m total · ${stats.platformsDurationMin}m platforms`,
                color: '#10B981',
              },
              {
                label: 'Tools · Assignments · Reels',
                val: `${stats.readyToolsCount} · ${stats.assignmentsCount} · ${stats.reelExtractableCount}`,
                sub: `${stats.quizzesCount} quizzes attached`,
                color: '#0EA5E9',
              },
            ].map((kpi) => (
              <div key={kpi.label} className="cb-card p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cb-muted)]">
                  {kpi.label}
                </p>
                <p
                  className="font-mono-num mt-2 text-2xl font-extrabold"
                  style={{ color: kpi.color }}
                >
                  {kpi.val}
                </p>
                <p className="mt-1 text-xs text-[var(--cb-muted)]">{kpi.sub}</p>
              </div>
            ))}
          </div>

          {/* Recorded vs Remaining Production Bar */}
          <div className="cb-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[var(--cb-text)]">
                  Recording &amp; Production Readiness Progress
                </h3>
                <p className="text-xs text-[var(--cb-muted)]">
                  Recorded / Editing / Ready / Published vs Remaining lessons to shoot
                </p>
              </div>
              <span
                className="font-mono-num text-sm font-extrabold"
                style={{ color: '#10B981' }}
              >
                {stats.recordedOrFurtherCount} / {stats.totalLessons} (
                {stats.productionProgressPct}%)
              </span>
            </div>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[var(--cb-well)]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${stats.productionProgressPct}%`,
                  backgroundColor: '#10B981',
                }}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--cb-muted)]">
              <span>
                Remaining to record:{' '}
                <strong className="font-mono-num text-[var(--cb-text)]">
                  {stats.remainingToRecordCount}
                </strong>{' '}
                lessons
              </span>
              <span>
                Dec 2026 Batches Completed:{' '}
                <strong className="font-mono-num text-[var(--cb-text)]">
                  {stats.milestonesDoneCount} / {stats.milestonesTotalCount}
                </strong>
              </span>
              <span>
                Launch Readiness:{' '}
                <strong className="font-mono-num text-[var(--cb-text)]">
                  {stats.readinessDoneCount} / {stats.readinessTotalCount}
                </strong>
              </span>
            </div>
          </div>

          {/* Module Duration Distribution Chart */}
          <div className="cb-card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[var(--cb-text)]">
                  Duration Distribution by Module (Minutes)
                </h3>
                <p className="text-xs text-[var(--cb-muted)]">
                  Emerald = 4 Ad Platforms (Meta, TikTok, Google, Snapchat) · Sky Blue = Core, AI &amp; Capstone
                </p>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="code" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(val) => [`${val ?? 0} min`, 'Duration']}
                    labelFormatter={(label) => `Module ${label}`}
                  />
                  <Bar dataKey="durationMin" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.code}
                        fill={entry.isPlatform ? '#10B981' : '#0EA5E9'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: MODULES MANAGER (FULL CRUD) ─────────────────────────────── */}
      {activeTab === 'modules' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[var(--cb-muted)]">
              Edit Arabic/English titles, story progression, deliverables, reorder modules, or toggle public visibility.
            </p>
            <button
              type="button"
              onClick={() => {
                const nextId =
                  diplomaData.modules.reduce((m, x) => Math.max(m, x.id), 0) + 1;
                setIsAddingModule(true);
                setEditingModule({
                  id: nextId,
                  code: String(nextId).padStart(2, '0'),
                  titleEn: 'New Module',
                  titleAr: 'وحدة جديدة',
                  durationMin: 0,
                  lessonCount: 0,
                  storyProgressionAr: '',
                  deliverableAr: '',
                  productionNoteAr: '',
                  isPublished: true,
                  lessons: [],
                });
              }}
              className="cb-btn cb-btn-ink cb-btn-sm"
            >
              <Plus size={14} />
              <span>Add Module</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {diplomaData.modules.map((mod, idx) => (
              <div
                key={mod.id}
                className="cb-card flex flex-col justify-between gap-3 p-4 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className="font-mono-num flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
                    style={{
                      backgroundColor: (
                        PLATFORM_MODULE_IDS as readonly number[]
                      ).includes(mod.id)
                        ? '#10B981'
                        : '#0F172A',
                    }}
                  >
                    {mod.code}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[var(--cb-text)]">
                        {mod.titleEn}
                      </span>
                      <span dir="rtl" className="text-sm font-semibold text-[var(--cb-muted)]">
                        — {mod.titleAr}
                      </span>
                    </div>
                    <p className="font-mono-num mt-0.5 text-xs text-[var(--cb-muted)]">
                      {mod.lessons.length} lessons · {mod.durationMin} min ·{' '}
                      {mod.isPublished ? 'Published' : 'Draft'}
                    </p>
                    <p dir="rtl" className="mt-1 line-clamp-1 text-xs text-[var(--cb-muted)]">
                      المخرج: {mod.deliverableAr}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleModulePublish(mod.id)}
                    className="cb-btn cb-btn-sm"
                    title={mod.isPublished ? 'Unpublish' : 'Publish'}
                  >
                    {mod.isPublished ? <Eye size={14} /> : <EyeOff size={14} />}
                    <span>{mod.isPublished ? 'Published' : 'Draft'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleReorderModule(idx, -1)}
                    aria-label="Move module up"
                    className="cb-btn cb-btn-sm"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === diplomaData.modules.length - 1}
                    onClick={() => handleReorderModule(idx, 1)}
                    aria-label="Move module down"
                    className="cb-btn cb-btn-sm"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingModule(false);
                      setEditingModule({ ...mod });
                    }}
                    className="cb-btn cb-btn-sm"
                  >
                    <Edit3 size={14} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteModule(mod)}
                    aria-label={`Delete module ${mod.code}`}
                    className="cb-btn cb-btn-sm text-rose-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 3: LESSONS MANAGER (FULL CRUD + BULK ACTIONS) ──────────────── */}
      {activeTab === 'lessons' && (
        <div className="flex flex-col gap-3">
          {/* Filter & Add Toolbar */}
          <div className="cb-card flex flex-col gap-3 p-4">
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
              <div className="relative md:col-span-4">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--cb-muted)]"
                />
                <input
                  type="search"
                  data-testid="admin-lessons-search"
                  value={lessonSearch}
                  onChange={(e) => setLessonSearch(e.target.value)}
                  placeholder="Search #001, Arabic or English title..."
                  className="cb-input w-full pl-9"
                />
              </div>

              <select
                value={lessonModuleFilter}
                onChange={(e) =>
                  setLessonModuleFilter(
                    e.target.value === 'all' ? 'all' : Number(e.target.value)
                  )
                }
                className="cb-input md:col-span-3"
              >
                <option value="all">All Modules ({diplomaData.modules.length})</option>
                {diplomaData.modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.code} — {m.titleEn}
                  </option>
                ))}
              </select>

              <select
                value={lessonPartFilter}
                onChange={(e) =>
                  setLessonPartFilter(
                    e.target.value === 'all'
                      ? 'all'
                      : (Number(e.target.value) as 1 | 2)
                  )
                }
                className="cb-input md:col-span-2"
              >
                <option value="all">All Parts</option>
                <option value="1">Meta Part 1</option>
                <option value="2">Meta Part 2</option>
              </select>

              <select
                value={lessonStatusFilter}
                onChange={(e) =>
                  setLessonStatusFilter(
                    e.target.value as LessonStatus | 'all'
                  )
                }
                className="cb-input md:col-span-3"
              >
                <option value="all">All Statuses</option>
                {(Object.keys(LESSON_STATUS_LABELS) as LessonStatus[]).map(
                  (st) => (
                    <option key={st} value={st}>
                      {LESSON_STATUS_LABELS[st].en} ({LESSON_STATUS_LABELS[st].ar})
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[var(--cb-text)]">
                  <input
                    type="checkbox"
                    checked={lessonPreviewOnly}
                    onChange={(e) => setLessonPreviewOnly(e.target.checked)}
                  />
                  Free Preview Only
                </label>
                <span className="font-mono-num text-[var(--cb-muted)]">
                  Showing {flatFilteredLessons.length} of {stats.totalLessons} lessons
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const targetModId =
                    lessonModuleFilter === 'all'
                      ? diplomaData.modules[0]?.id ?? 1
                      : lessonModuleFilter;
                  const nextId = generateNextLessonId(diplomaData.modules);
                  setEditingLesson({
                    isNew: true,
                    lesson: {
                      id: nextId,
                      moduleId: targetModId,
                      ...(targetModId === 4 ? { part: 1 } : {}),
                      titleEn: 'New Practical Lesson',
                      titleAr: 'درس عملي جديد',
                      durationMin: 8,
                      videoUrl: '',
                      isFreePreview: false,
                      isPublished: true,
                      status: 'planned',
                      hasAssignment: false,
                      assignmentTitle: '',
                      hasQuiz: false,
                      attachedTool: '',
                      reelExtractable: false,
                    },
                  });
                }}
                className="cb-btn cb-btn-ink cb-btn-sm"
              >
                <Plus size={14} />
                <span>Add Lesson</span>
              </button>
            </div>

            {/* Bulk Actions Bar */}
            {selectedLessonIds.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs">
                <span className="font-bold text-[var(--cb-text)]">
                  {selectedLessonIds.length} lesson(s) selected
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleBulkAction('publish')}
                    className="cb-btn cb-btn-sm"
                  >
                    Publish All
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('unpublish')}
                    className="cb-btn cb-btn-sm"
                  >
                    Unpublish All
                  </button>
                  <select
                    value={bulkStatusTarget}
                    onChange={(e) =>
                      setBulkStatusTarget(e.target.value as LessonStatus)
                    }
                    className="cb-input py-1 text-xs"
                  >
                    {(Object.keys(LESSON_STATUS_LABELS) as LessonStatus[]).map(
                      (st) => (
                        <option key={st} value={st}>
                          {LESSON_STATUS_LABELS[st].en}
                        </option>
                      )
                    )}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('status')}
                    className="cb-btn cb-btn-ink cb-btn-sm"
                  >
                    Apply Status
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedLessonIds([])}
                    className="cb-btn cb-btn-sm"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Lessons Table */}
          <div className="cb-card overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--cb-line)] text-[11px] uppercase tracking-wider text-[var(--cb-muted)]">
                  <th className="p-3">
                    <input
                      type="checkbox"
                      aria-label="Select all filtered lessons"
                      checked={
                        flatFilteredLessons.length > 0 &&
                        flatFilteredLessons.every(({ lesson }) =>
                          selectedLessonIds.includes(lesson.id)
                        )
                      }
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedLessonIds(
                            flatFilteredLessons.map(({ lesson }) => lesson.id)
                          );
                        } else {
                          setSelectedLessonIds([]);
                        }
                      }}
                    />
                  </th>
                  <th className="p-3">ID / Mod</th>
                  <th className="p-3">Lesson Title (AR / EN)</th>
                  <th className="p-3">Min</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Flags</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cb-line)]">
                {flatFilteredLessons.map(({ mod, lesson }) => {
                  const isChecked = selectedLessonIds.includes(lesson.id);
                  return (
                    <tr
                      key={`${mod.id}-${lesson.id}`}
                      data-testid={`admin-lesson-row-${lesson.id}`}
                      className="hover:bg-[var(--cb-well)]/60"
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) =>
                            setSelectedLessonIds((prev) =>
                              e.target.checked
                                ? [...prev, lesson.id]
                                : prev.filter((id) => id !== lesson.id)
                            )
                          }
                        />
                      </td>
                      <td className="p-3 font-mono-num">
                        <div className="font-bold text-[var(--cb-text)]">
                          #{lesson.id}
                        </div>
                        <div className="text-[10px] text-[var(--cb-muted)]">
                          M{mod.code}
                          {lesson.part ? ` · P${lesson.part}` : ''}
                        </div>
                      </td>
                      <td className="max-w-xs p-3">
                        <div dir="rtl" className="font-bold text-[var(--cb-text)]">
                          {lesson.titleAr}
                        </div>
                        <div className="truncate text-[11px] text-[var(--cb-muted)]">
                          {lesson.titleEn}
                        </div>
                        {lesson.attachedTool && (
                          <div className="mt-0.5 flex items-center gap-1 text-[10px] text-sky-500">
                            <Wrench size={10} />
                            <span className="truncate">{lesson.attachedTool}</span>
                          </div>
                        )}
                      </td>
                      <td className="p-3 font-mono-num font-semibold">
                        {lesson.durationMin}m
                      </td>
                      <td className="p-3">
                        <select
                          aria-label={`Status for lesson ${lesson.id}`}
                          value={lesson.status}
                          onChange={(e) =>
                            updateLessonInline(mod.id, lesson.id, {
                              status: e.target.value as LessonStatus,
                            })
                          }
                          className="cb-input py-1 text-[11px]"
                        >
                          {(
                            Object.keys(LESSON_STATUS_LABELS) as LessonStatus[]
                          ).map((st) => (
                            <option key={st} value={st}>
                              {LESSON_STATUS_LABELS[st].en}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateLessonInline(mod.id, lesson.id, {
                                isPublished: !lesson.isPublished,
                              })
                            }
                            className={`cursor-pointer rounded px-2 py-0.5 text-[10px] font-bold ${
                              lesson.isPublished
                                ? 'bg-emerald-500/20 text-emerald-500'
                                : 'bg-slate-500/20 text-slate-400'
                            }`}
                          >
                            {lesson.isPublished ? 'Pub' : 'Draft'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateLessonInline(mod.id, lesson.id, {
                                isFreePreview: !lesson.isFreePreview,
                              })
                            }
                            className={`cursor-pointer rounded px-2 py-0.5 text-[10px] font-bold ${
                              lesson.isFreePreview
                                ? 'bg-sky-500/20 text-sky-500'
                                : 'bg-[var(--cb-well)] text-[var(--cb-muted)]'
                            }`}
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateLessonInline(mod.id, lesson.id, {
                                hasAssignment: !lesson.hasAssignment,
                              })
                            }
                            className={`cursor-pointer rounded px-2 py-0.5 text-[10px] font-bold ${
                              lesson.hasAssignment
                                ? 'bg-amber-500/20 text-amber-500'
                                : 'bg-[var(--cb-well)] text-[var(--cb-muted)]'
                            }`}
                          >
                            Task
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateLessonInline(mod.id, lesson.id, {
                                hasQuiz: !lesson.hasQuiz,
                              })
                            }
                            className={`cursor-pointer rounded px-2 py-0.5 text-[10px] font-bold ${
                              lesson.hasQuiz
                                ? 'bg-violet-500/20 text-violet-400'
                                : 'bg-[var(--cb-well)] text-[var(--cb-muted)]'
                            }`}
                          >
                            Quiz
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateLessonInline(mod.id, lesson.id, {
                                reelExtractable: !lesson.reelExtractable,
                              })
                            }
                            title="Reel Extractable"
                            className={`inline-flex cursor-pointer items-center gap-0.5 rounded px-2 py-0.5 text-[10px] font-bold ${
                              lesson.reelExtractable
                                ? 'bg-pink-500/20 text-pink-400'
                                : 'bg-[var(--cb-well)] text-[var(--cb-muted)]'
                            }`}
                          >
                            <Film size={10} />
                            Reel
                          </button>
                        </div>
                      </td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleReorderLesson(mod.id, lesson.id, -1)}
                            aria-label={`Move lesson ${lesson.id} up`}
                            className="cb-btn cb-btn-sm px-1.5"
                          >
                            <ArrowUp size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReorderLesson(mod.id, lesson.id, 1)}
                            aria-label={`Move lesson ${lesson.id} down`}
                            className="cb-btn cb-btn-sm px-1.5"
                          >
                            <ArrowDown size={12} />
                          </button>
                          <button
                            type="button"
                            data-testid={`edit-lesson-btn-${lesson.id}`}
                            onClick={() =>
                              setEditingLesson({
                                isNew: false,
                                lesson: { ...lesson },
                              })
                            }
                            aria-label={`Edit lesson ${lesson.id}`}
                            className="cb-btn cb-btn-sm px-2"
                          >
                            <Edit3 size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateLesson(mod.id, lesson)}
                            aria-label={`Duplicate lesson ${lesson.id}`}
                            className="cb-btn cb-btn-sm px-1.5"
                          >
                            <Copy size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDeleteLesson({ moduleId: mod.id, lesson })
                            }
                            aria-label={`Delete lesson ${lesson.id}`}
                            className="cb-btn cb-btn-sm px-1.5 text-rose-500"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 4: PRODUCTION ROADMAP (DECEMBER 2026) ──────────────────────── */}
      {activeTab === 'roadmap' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="cb-card p-5 lg:col-span-8">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--cb-text)]">
                  December 2026 Production Schedule (10 Batches)
                </h3>
                <p className="text-xs text-[var(--cb-muted)]">
                  Track shooting, editing, and publishing batches through Dec 31 launch
                </p>
              </div>
              <span className="font-mono-num text-xs font-bold text-emerald-500">
                {stats.milestonesDoneCount} / {stats.milestonesTotalCount} DONE
              </span>
            </div>

            <div className="space-y-2.5">
              {diplomaData.productionRoadmap.map((m) => (
                <div
                  key={m.id}
                  data-testid={`roadmap-row-${m.id}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)]/50 p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="font-mono-num rounded bg-[#0F172A] px-2 py-0.5 text-[11px] font-bold text-white"
                      >
                        {m.dateRange}
                      </span>
                      <span className="font-mono-num text-[11px] text-[var(--cb-muted)]">
                        {m.targetLessons > 0
                          ? `${m.targetLessons} lessons`
                          : 'QA & Launch'}
                      </span>
                    </div>
                    <p dir="rtl" className="mt-1.5 text-sm font-semibold text-[var(--cb-text)]">
                      {m.taskAr}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {(['pending', 'in_progress', 'done'] as MilestoneStatus[]).map(
                      (st) => {
                        const active = m.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            data-testid={`milestone-${m.id}-${st}`}
                            onClick={() => handleMilestoneStatusChange(m.id, st)}
                            className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                              active
                                ? st === 'done'
                                  ? 'bg-emerald-500 text-white'
                                  : st === 'in_progress'
                                    ? 'bg-sky-500 text-white'
                                    : 'bg-slate-700 text-white'
                                : 'bg-[var(--cb-well)] text-[var(--cb-muted)] hover:text-[var(--cb-text)]'
                            }`}
                          >
                            {MILESTONE_STATUS_LABELS[st].en}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4-Item Launch Readiness Checklist */}
          <div className="cb-card p-5 lg:col-span-4">
            <div className="mb-4 flex items-center gap-2">
              <ListChecks size={18} className="text-emerald-500" />
              <h3 className="text-sm font-bold text-[var(--cb-text)]">
                Launch Readiness Checklist
              </h3>
            </div>
            <div className="space-y-3">
              {diplomaData.readinessChecklist.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)]/50 p-3.5"
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => handleToggleReadiness(item.id)}
                    className="mt-1"
                  />
                  <div dir="rtl" className="flex-1 text-right">
                    <p
                      className={`text-sm font-bold ${
                        item.completed
                          ? 'line-through opacity-60'
                          : 'text-[var(--cb-text)]'
                      }`}
                    >
                      {item.labelAr}
                    </p>
                    <p className="mt-1 text-xs text-[var(--cb-muted)]">
                      {item.detailAr}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 5: QESH, BUSINESS CASES & GRADUATION RUBRIC ────────────────── */}
      {activeTab === 'rubric' && (
        <div className="flex flex-col gap-4">
          {/* Graduation Rubric Editor with 100% Sum Validation */}
          <div className="cb-card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[var(--cb-text)]">
                  Graduation Evaluation Rubric (معايير التخرج)
                </h3>
                <p className="text-xs text-[var(--cb-muted)]">
                  Weights must total exactly 100% before saving to the public site.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  data-testid="rubric-sum-badge"
                  className={`font-mono-num rounded-lg px-3 py-1 text-xs font-extrabold ${
                    draftWeightsValid
                      ? 'bg-emerald-500/20 text-emerald-500'
                      : 'bg-rose-500/20 text-rose-500'
                  }`}
                >
                  Sum: {draftWeightsSum}% {draftWeightsValid ? '✓ Valid' : '≠ 100%'}
                </span>
                <button
                  type="button"
                  disabled={!draftWeightsValid}
                  onClick={handleSaveRubricTab}
                  className="cb-btn cb-btn-ink cb-btn-sm disabled:opacity-50"
                >
                  <Save size={14} />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {rubricDraft.map((crit, idx) => (
                <div
                  key={crit.id}
                  className="flex items-center gap-3 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)]/40 p-3"
                >
                  <input
                    type="text"
                    dir="rtl"
                    value={crit.labelAr}
                    onChange={(e) =>
                      setRubricDraft((prev) =>
                        prev.map((c, i) =>
                          i === idx ? { ...c, labelAr: e.target.value } : c
                        )
                      )
                    }
                    className="cb-input flex-1"
                  />
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={crit.weightPercent}
                      onChange={(e) =>
                        setRubricDraft((prev) =>
                          prev.map((c, i) =>
                            i === idx
                              ? { ...c, weightPercent: Number(e.target.value) || 0 }
                              : c
                          )
                        )
                      }
                      className="cb-input font-mono-num w-20 text-center"
                    />
                    <span className="font-mono-num text-xs font-bold">%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* QESH Method Editor */}
          <div className="cb-card p-5">
            <h3 className="mb-3 text-sm font-bold text-[var(--cb-text)]">
              QESH Method Steps (منهجية القيشاوي)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {qeshDraft.map((step, idx) => (
                <div
                  key={step.letter}
                  className="space-y-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)]/40 p-3"
                >
                  <span className="font-mono-num text-lg font-extrabold text-emerald-500">
                    {step.letter}
                  </span>
                  <input
                    type="text"
                    value={step.titleEn}
                    onChange={(e) =>
                      setQeshDraft((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, titleEn: e.target.value } : s
                        )
                      )
                    }
                    className="cb-input w-full text-xs"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={step.titleAr}
                    onChange={(e) =>
                      setQeshDraft((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, titleAr: e.target.value } : s
                        )
                      )
                    }
                    className="cb-input w-full text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 3 Business Cases Editor */}
          <div className="cb-card p-5">
            <h3 className="mb-3 text-sm font-bold text-[var(--cb-text)]">
              3 Real Business Cases (الحالات التطبيقية الثلاث)
            </h3>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
              {casesDraft.map((bc, idx) => (
                <div
                  key={bc.id}
                  className="space-y-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)]/40 p-3.5"
                >
                  <input
                    type="text"
                    value={bc.label}
                    onChange={(e) =>
                      setCasesDraft((prev) =>
                        prev.map((c, i) =>
                          i === idx ? { ...c, label: e.target.value } : c
                        )
                      )
                    }
                    className="cb-input font-mono-num w-full text-[11px]"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={bc.titleAr}
                    onChange={(e) =>
                      setCasesDraft((prev) =>
                        prev.map((c, i) =>
                          i === idx ? { ...c, titleAr: e.target.value } : c
                        )
                      )
                    }
                    className="cb-input w-full text-xs font-bold"
                  />
                  <textarea
                    rows={3}
                    dir="rtl"
                    value={bc.descriptionAr}
                    onChange={(e) =>
                      setCasesDraft((prev) =>
                        prev.map((c, i) =>
                          i === idx
                            ? { ...c, descriptionAr: e.target.value }
                            : c
                        )
                      )
                    }
                    className="cb-textarea w-full text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── MODULE EDIT MODAL ──────────────────────────────────────────────── */}
      {editingModule && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSaveModuleForm}
            className="cb-card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--cb-text)]">
                {isAddingModule
                  ? 'Add New Module'
                  : `Edit Module ${editingModule.code}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingModule(null);
                  setIsAddingModule(false);
                }}
                className="cb-btn cb-btn-sm"
              >
                <X size={14} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs">
                <span className="font-semibold">Code (e.g. 01)</span>
                <input
                  required
                  value={editingModule.code}
                  onChange={(e) =>
                    setEditingModule({ ...editingModule, code: e.target.value })
                  }
                  className="cb-input font-mono-num w-full"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-semibold">English Title</span>
                <input
                  required
                  value={editingModule.titleEn}
                  onChange={(e) =>
                    setEditingModule({ ...editingModule, titleEn: e.target.value })
                  }
                  className="cb-input w-full"
                />
              </label>
              <label className="space-y-1 text-xs sm:col-span-2">
                <span className="font-semibold">Arabic Title (العنوان بالعربية)</span>
                <input
                  required
                  dir="rtl"
                  value={editingModule.titleAr}
                  onChange={(e) =>
                    setEditingModule({ ...editingModule, titleAr: e.target.value })
                  }
                  className="cb-input w-full"
                />
              </label>
              <label className="space-y-1 text-xs sm:col-span-2">
                <span className="font-semibold">Story Progression (AR)</span>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={editingModule.storyProgressionAr}
                  onChange={(e) =>
                    setEditingModule({
                      ...editingModule,
                      storyProgressionAr: e.target.value,
                    })
                  }
                  className="cb-textarea w-full"
                />
              </label>
              <label className="space-y-1 text-xs sm:col-span-2">
                <span className="font-semibold">Deliverable (AR)</span>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={editingModule.deliverableAr}
                  onChange={(e) =>
                    setEditingModule({
                      ...editingModule,
                      deliverableAr: e.target.value,
                    })
                  }
                  className="cb-textarea w-full"
                />
              </label>
              <label className="space-y-1 text-xs sm:col-span-2">
                <span className="font-semibold">Production Note (AR, optional)</span>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={editingModule.productionNoteAr ?? ''}
                  onChange={(e) =>
                    setEditingModule({
                      ...editingModule,
                      productionNoteAr: e.target.value,
                    })
                  }
                  className="cb-textarea w-full"
                />
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingModule(null);
                  setIsAddingModule(false);
                }}
                className="cb-btn cb-btn-sm"
              >
                Cancel
              </button>
              <button type="submit" className="cb-btn cb-btn-ink cb-btn-sm">
                <Save size={14} />
                <span>Save Module</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── LESSON SLIDE-OVER EDITOR MODAL ─────────────────────────────────── */}
      {editingLesson && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="lesson-editor-modal"
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-sm"
          onClick={() => setEditingLesson(null)}
        >
          <form
            onSubmit={handleSaveLessonSlideOver}
            onClick={(e) => e.stopPropagation()}
            className="cb-card flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto rounded-none p-6 sm:rounded-l-2xl"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--cb-line)] pb-3">
                <div>
                  <p className="font-mono-num text-[11px] font-bold text-emerald-500">
                    {editingLesson.isNew
                      ? 'ADD NEW LESSON'
                      : `EDIT LESSON #${editingLesson.lesson.id}`}
                  </p>
                  <h3 className="text-base font-bold text-[var(--cb-text)]">
                    Lesson Details &amp; Media
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingLesson(null)}
                  className="cb-btn cb-btn-sm"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-xs">
                  <span className="font-semibold">Lesson ID</span>
                  <input
                    required
                    value={editingLesson.lesson.id}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        lesson: { ...editingLesson.lesson, id: e.target.value },
                      })
                    }
                    className="cb-input font-mono-num w-full"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-semibold">Duration (min)</span>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    required
                    value={editingLesson.lesson.durationMin}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        lesson: {
                          ...editingLesson.lesson,
                          durationMin: Number(e.target.value) || 8,
                        },
                      })
                    }
                    className="cb-input font-mono-num w-full"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold">Arabic Title (عنوان الدرس)</span>
                <input
                  required
                  dir="rtl"
                  data-testid="lesson-editor-title-ar"
                  value={editingLesson.lesson.titleAr}
                  onChange={(e) =>
                    setEditingLesson({
                      ...editingLesson,
                      lesson: { ...editingLesson.lesson, titleAr: e.target.value },
                    })
                  }
                  className="cb-input w-full"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold">English Title</span>
                <input
                  required
                  value={editingLesson.lesson.titleEn}
                  onChange={(e) =>
                    setEditingLesson({
                      ...editingLesson,
                      lesson: { ...editingLesson.lesson, titleEn: e.target.value },
                    })
                  }
                  className="cb-input w-full"
                />
              </label>

              {editingLesson.lesson.moduleId === 4 && (
                <label className="block space-y-1 text-xs">
                  <span className="font-semibold">Meta Ads Part</span>
                  <select
                    value={editingLesson.lesson.part ?? 1}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        lesson: {
                          ...editingLesson.lesson,
                          part: Number(e.target.value) as 1 | 2,
                        },
                      })
                    }
                    className="cb-input w-full"
                  >
                    <option value={1}>Part 1 — Foundations &amp; Launch</option>
                    <option value={2}>Part 2 — Scaling &amp; Optimization</option>
                  </select>
                </label>
              )}

              <label className="block space-y-1 text-xs">
                <span className="font-semibold">
                  Video Embed URL (YouTube / Vimeo / Loom / MP4)
                </span>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={editingLesson.lesson.videoUrl}
                  onChange={(e) =>
                    setEditingLesson({
                      ...editingLesson,
                      lesson: { ...editingLesson.lesson, videoUrl: e.target.value },
                    })
                  }
                  className="cb-input w-full"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold">Attached Tool / Sheet Template</span>
                <input
                  dir="rtl"
                  placeholder="مثال: Media Plan Sheet / ROAS Calculator"
                  value={editingLesson.lesson.attachedTool}
                  onChange={(e) =>
                    setEditingLesson({
                      ...editingLesson,
                      lesson: {
                        ...editingLesson.lesson,
                        attachedTool: e.target.value,
                      },
                    })
                  }
                  className="cb-input w-full"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold">Assignment Title (AR)</span>
                <input
                  dir="rtl"
                  placeholder="مثال: بطاقة تشخيص براند الملابس"
                  value={editingLesson.lesson.assignmentTitle}
                  onChange={(e) =>
                    setEditingLesson({
                      ...editingLesson,
                      lesson: {
                        ...editingLesson.lesson,
                        assignmentTitle: e.target.value,
                      },
                    })
                  }
                  className="cb-input w-full"
                />
              </label>

              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                {[
                  { key: 'isPublished', label: 'Published on site' },
                  { key: 'isFreePreview', label: 'Free Preview enabled' },
                  { key: 'hasAssignment', label: 'Has Assignment' },
                  { key: 'hasQuiz', label: 'Has Quiz' },
                  { key: 'reelExtractable', label: 'Reel Extractable' },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--cb-well)]/60 p-2"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(
                        editingLesson.lesson[opt.key as keyof Lesson]
                      )}
                      onChange={(e) =>
                        setEditingLesson({
                          ...editingLesson,
                          lesson: {
                            ...editingLesson.lesson,
                            [opt.key]: e.target.checked,
                          },
                        })
                      }
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-[var(--cb-line)] pt-4">
              <button
                type="button"
                onClick={() => setEditingLesson(null)}
                className="cb-btn cb-btn-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                data-testid="lesson-editor-save-btn"
                className="cb-btn cb-btn-ink cb-btn-sm"
              >
                <Check size={14} />
                <span>Save Lesson</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── CONFIRMATION DIALOGS ───────────────────────────────────────────── */}
      {confirmDeleteModule && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div className="cb-card w-full max-w-md p-6">
            <div className="flex items-center gap-2 text-rose-500">
              <AlertTriangle size={18} />
              <h3 className="text-base font-bold">
                Delete Module {confirmDeleteModule.code}?
              </h3>
            </div>
            <p className="mt-2 text-xs text-[var(--cb-muted)]">
              This will permanently remove «{confirmDeleteModule.titleEn}» and all{' '}
              {confirmDeleteModule.lessons.length} lesson(s) inside it.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteModule(null)}
                className="cb-btn cb-btn-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteModuleConfirmed}
                className="cb-btn cb-btn-sm bg-rose-600 text-white"
              >
                Delete Module
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteLesson && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div className="cb-card w-full max-w-md p-6">
            <div className="flex items-center gap-2 text-rose-500">
              <AlertTriangle size={18} />
              <h3 className="text-base font-bold">
                Delete Lesson #{confirmDeleteLesson.lesson.id}?
              </h3>
            </div>
            <p className="mt-2 text-xs text-[var(--cb-muted)]">
              Remove «{confirmDeleteLesson.lesson.titleEn}» from this module?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteLesson(null)}
                className="cb-btn cb-btn-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteLessonConfirmed}
                className="cb-btn cb-btn-sm bg-rose-600 text-white"
              >
                Delete Lesson
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="confirm-reset-diploma-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div className="cb-card w-full max-w-md p-6">
            <div className="flex items-center gap-2 text-amber-500">
              <RotateCcw size={18} />
              <h3 className="text-base font-bold">
                Reset to Official Roadmap V1.0?
              </h3>
            </div>
            <p className="mt-2 text-xs text-[var(--cb-muted)]">
              This will restore all 10 modules, 107 verbatim lessons, 3 business cases, QESH steps, graduation weights (25/30/30/15), and December 2026 milestones back to the official V1.0 plan.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="cb-btn cb-btn-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="confirm-reset-diploma-btn"
                onClick={handleResetToOfficialV1}
                className="cb-btn cb-btn-ink cb-btn-sm"
              >
                Confirm Reset V1.0
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
