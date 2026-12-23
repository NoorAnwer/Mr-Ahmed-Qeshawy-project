import {
  normalizeSearchText,
  type ProgramCategory,
  type ProgramItem,
} from './data';

export type CourseTagId =
  | 'meta-ads'
  | 'attribution'
  | 'media-plan'
  | 'pmo'
  | 'linkedin'
  | 'mentorship'
  | 'certificate'
  | 'templates';

export interface CourseFilterTag {
  id: CourseTagId;
  labelAr: string;
  keywords: string[];
}

export const COURSE_FILTER_TAGS: CourseFilterTag[] = [
  {
    id: 'meta-ads',
    labelAr: 'Meta & Paid Ads',
    keywords: ['meta', 'google', 'tiktok', 'snapchat', 'اعلانات', 'إعلانات', 'ميديا'],
  },
  {
    id: 'attribution',
    labelAr: 'Attribution & ROAS',
    keywords: ['attribution', 'roas', 'cac', 'cpm', 'cpa', 'احاله', 'إحالة', 'ربحية'],
  },
  {
    id: 'media-plan',
    labelAr: 'Marketing & Media Plan',
    keywords: ['media plan', 'marketing plan', 'stp', 'kpi', 'خطة تسويق', 'فانل', 'funnel'],
  },
  {
    id: 'pmo',
    labelAr: 'PMO & Governance',
    keywords: ['pmo', 'pmi', 'agile', 'waterfall', 'raci', 'evm', 'حوكمة', 'مكتب إدارة المشاريع'],
  },
  {
    id: 'linkedin',
    labelAr: 'LinkedIn & Brand',
    keywords: ['linkedin', 'brand', 'براند', 'محتوى', 'b2b', 'تموضع'],
  },
  {
    id: 'mentorship',
    labelAr: 'توجيه فردي 1:1',
    keywords: ['1:1', 'mentorship', 'توجيه فردي', 'ارشاد', 'إرشاد', 'جلسات فردية', 'جلسة فردية'],
  },
  {
    id: 'certificate',
    labelAr: 'شهادة مقيّمة (Rubric)',
    keywords: ['شهادة', 'rubric', 'capstone', 'مشروع تخرج', 'تقييم شخصي', 'special course'],
  },
  {
    id: 'templates',
    labelAr: 'قوالب وشيتات جاهزة',
    keywords: ['قالب', 'قوالب', 'حاسبة', 'شيت', 'لوحة', 'خارطة طريق', 'checklist'],
  },
];

export interface CourseCatalogFilterOptions {
  category: ProgramCategory;
  selectedTags: CourseTagId[];
  query: string;
}

function buildProgramSearchCorpus(program: ProgramItem): string {
  const curriculumText = program.curriculum
    .map((m) => `${m.code} ${m.title} ${m.duration} ${m.deliverable} ${m.topics.join(' ')}`)
    .join(' ');
  return normalizeSearchText(
    [
      program.title,
      program.englishTitle,
      program.categoryLabel,
      program.durationLabel,
      program.formatLabel,
      program.summary,
      program.outcomes.join(' '),
      program.toolsIncluded.join(' '),
      curriculumText,
    ].join(' ')
  );
}

/**
 * Deterministically derives relevant CourseTagId values for any ProgramItem
 * (works seamlessly for both seeded programs and CMS-edited programs).
 */
export function getProgramTags(program: ProgramItem): CourseTagId[] {
  const corpus = buildProgramSearchCorpus(program);
  const tags: CourseTagId[] = [];

  for (const tag of COURSE_FILTER_TAGS) {
    const matched = tag.keywords.some((kw) =>
      corpus.includes(normalizeSearchText(kw))
    );
    if (matched) {
      tags.push(tag.id);
    }
  }

  // Ensure category-aligned default tag if CMS edits stripped keywords
  if (program.category === 'pmo' && !tags.includes('pmo')) tags.push('pmo');
  if (program.category === 'branding' && !tags.includes('linkedin')) tags.push('linkedin');
  if (program.category === 'mentorship' && !tags.includes('mentorship')) tags.push('mentorship');
  if (program.category === 'growth' && !tags.includes('meta-ads')) tags.push('meta-ads');

  return tags;
}

/**
 * Returns human-readable Arabic tag labels for display as unboxed metadata on program cards.
 */
export function getProgramTagLabels(program: ProgramItem): Array<{ id: CourseTagId; labelAr: string }> {
  const tagIds = getProgramTags(program);
  return tagIds
    .map((id) => COURSE_FILTER_TAGS.find((t) => t.id === id))
    .filter((t): t is CourseFilterTag => Boolean(t))
    .map((t) => ({ id: t.id, labelAr: t.labelAr }));
}

/**
 * Filters the course catalog simultaneously by Category, Selected Tags (intersection),
 * and Instant Search query (multi-token Arabic + English normalized matching).
 */
export function filterCourseCatalog(
  programs: ProgramItem[],
  options: CourseCatalogFilterOptions
): ProgramItem[] {
  const { category, selectedTags, query } = options;
  const normalizedQuery = normalizeSearchText(query);
  const queryTokens = normalizedQuery ? normalizedQuery.split(' ').filter(Boolean) : [];

  return programs.filter((program) => {
    if (category !== 'all' && program.category !== category) {
      return false;
    }

    if (selectedTags.length > 0) {
      const programTags = getProgramTags(program);
      const hasAllSelectedTags = selectedTags.every((tagId) =>
        programTags.includes(tagId)
      );
      if (!hasAllSelectedTags) {
        return false;
      }
    }

    if (queryTokens.length > 0) {
      const corpus = buildProgramSearchCorpus(program);
      const matchesAllTokens = queryTokens.every((token) =>
        corpus.includes(token)
      );
      if (!matchesAllTokens) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Computes live match counts for each tag given the active category and search query,
 * so the UI can display accurate counts alongside every tag toggle.
 */
export function computeCourseTagCounts(
  programs: ProgramItem[],
  category: ProgramCategory,
  query: string
): Record<CourseTagId, number> {
  const baseMatches = filterCourseCatalog(programs, {
    category,
    selectedTags: [],
    query,
  });

  const counts = {} as Record<CourseTagId, number>;
  for (const tag of COURSE_FILTER_TAGS) {
    counts[tag.id] = baseMatches.filter((program) =>
      getProgramTags(program).includes(tag.id)
    ).length;
  }
  return counts;
}

/**
 * Toggles a tag cleanly inside an immutable selectedTags list.
 */
export function toggleCourseTag(
  currentTags: CourseTagId[],
  tagId: CourseTagId
): CourseTagId[] {
  if (currentTags.includes(tagId)) {
    return currentTags.filter((id) => id !== tagId);
  }
  return [...currentTags, tagId];
}
