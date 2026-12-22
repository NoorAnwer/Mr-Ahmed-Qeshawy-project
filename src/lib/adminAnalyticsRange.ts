export type AnalyticsDateRange = '7d' | '30d' | 'ytd';
export type AnalyticsChannelScope = 'all' | 'video' | 'social';

export interface DateRangeMeta {
  id: AnalyticsDateRange;
  label: string;
  shortLabel: string;
  periodCaption: string;
  comparisonLabel: string;
  daysCount: number;
}

export const DATE_RANGE_OPTIONS: DateRangeMeta[] = [
  {
    id: '7d',
    label: 'Last 7 Days',
    shortLabel: '7D',
    periodCaption: 'Dec 13 – Dec 19, 2026',
    comparisonLabel: 'vs prior 7d',
    daysCount: 7,
  },
  {
    id: '30d',
    label: 'Last 30 Days',
    shortLabel: '30D',
    periodCaption: 'Nov 20 – Dec 19, 2026',
    comparisonLabel: 'vs prior 30d',
    daysCount: 30,
  },
  {
    id: 'ytd',
    label: 'Year-to-Date',
    shortLabel: 'YTD',
    periodCaption: 'Jan 1 – Dec 19, 2026',
    comparisonLabel: 'vs last year',
    daysCount: 353,
  },
];

export function getDateRangeMeta(range: AnalyticsDateRange): DateRangeMeta {
  return (
    DATE_RANGE_OPTIONS.find((item) => item.id === range) ??
    DATE_RANGE_OPTIONS[2]
  );
}

export const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const LABELS_7D = ['Dec 13', 'Dec 14', 'Dec 15', 'Dec 16', 'Dec 17', 'Dec 18', 'Dec 19'];
const LABELS_30D = [
  'Nov 20',
  'Nov 23',
  'Nov 26',
  'Nov 29',
  'Dec 2',
  'Dec 5',
  'Dec 8',
  'Dec 11',
  'Dec 14',
  'Dec 17',
];

const SERIES_YTD: Record<'video' | 'social', Record<'cur' | 'prev', number[]>> = {
  video: {
    cur: [18.4, 21.2, 24.8, 22.9, 28.5, 34.2, 31.6, 35.8, 39.4, 44.2, 48.0, 52.5],
    prev: [12.1, 14.0, 16.5, 15.8, 19.2, 23.4, 21.9, 24.1, 26.8, 29.4, 32.0, 36.2],
  },
  social: {
    cur: [14.2, 16.5, 19.1, 18.4, 22.7, 26.9, 25.4, 28.2, 31.5, 36.8, 39.6, 43.2],
    prev: [10.4, 11.8, 13.9, 13.1, 15.7, 18.6, 17.5, 19.8, 22.1, 24.5, 27.1, 30.8],
  },
};

const SERIES_30D: Record<'video' | 'social', Record<'cur' | 'prev', number[]>> = {
  video: {
    cur: [3.6, 4.1, 4.4, 3.9, 4.8, 5.2, 4.9, 5.6, 6.1, 6.4],
    prev: [2.9, 3.3, 3.5, 3.2, 3.8, 4.1, 4.0, 4.4, 4.8, 5.1],
  },
  social: {
    cur: [2.8, 3.1, 3.5, 3.2, 3.7, 4.0, 3.8, 4.3, 4.7, 5.0],
    prev: [2.4, 2.6, 2.9, 2.7, 3.1, 3.4, 3.3, 3.6, 3.9, 4.2],
  },
};

const SERIES_7D: Record<'video' | 'social', Record<'cur' | 'prev', number[]>> = {
  video: {
    cur: [1.4, 1.7, 2.1, 1.9, 2.4, 2.8, 2.6],
    prev: [1.1, 1.4, 1.7, 1.6, 1.9, 2.2, 2.1],
  },
  social: {
    cur: [1.1, 1.3, 1.6, 1.5, 1.9, 2.2, 2.0],
    prev: [0.9, 1.1, 1.3, 1.3, 1.5, 1.8, 1.7],
  },
};

const BASE_HEAT: Record<'video' | 'social', number[][]> = {
  video: [
    [920, 840, 890, 1020, 1180, 1420, 1340],
    [3200, 2950, 3480, 3120, 2890, 4100, 4450],
    [4100, 3950, 4420, 4850, 4620, 5900, 6200],
    [6400, 5900, 6950, 6720, 5800, 5100, 6350],
  ],
  social: [
    [640, 590, 620, 710, 820, 1100, 980],
    [2450, 2280, 2650, 2490, 2310, 3300, 3580],
    [3120, 2980, 3390, 3680, 3540, 4520, 4810],
    [4820, 4490, 5180, 4920, 4380, 3950, 4720],
  ],
};

const BASE_EQ: Record<AnalyticsChannelScope, number[]> = {
  all: [0.44, 0.58, 0.52, 0.72, 0.65, 0.78, 0.62, 0.86, 0.74, 0.92],
  video: [0.48, 0.62, 0.56, 0.74, 0.68, 0.82, 0.7, 0.88, 0.8, 0.95],
  social: [0.38, 0.5, 0.46, 0.64, 0.58, 0.7, 0.54, 0.76, 0.66, 0.84],
};

export interface ComputeFilteredAnalyticsInput {
  scope: AnalyticsChannelScope;
  dateRange: AnalyticsDateRange;
  yearMode: 'cur' | 'prev';
  currentYear: number;
  currentMonthIndex: number;
  isAdmin: boolean;
  liveFollowers: number;
  liveViews: number;
  livePosts: number;
  liveAvgEngagement: number;
  connectedAccountsCount: number;
  fallbackAssetsCount: number;
  connectedChannelParts: Array<{ label: string; value: number }>;
}

export interface FilteredAnalyticsResult {
  dateRange: AnalyticsDateRange;
  meta: DateRangeMeta;
  kpis: {
    followersLabel: string;
    followers: number;
    followersDelta: number;
    followersMiniBars: number[];
    viewsLabel: string;
    views: number;
    viewsDelta: number;
    viewsSpark: number[];
    salesLabel: string;
    salesRevenueUsd: number;
    salesOrders: number;
    salesDelta: number;
    salesTargetShare: number;
    engagementRatePct: number;
    engagementDelta: number;
    eqBars: number[];
    publishedAssets: number;
  };
  growthScore: number;
  growthScoreDelta: number;
  chart: {
    title: string;
    subtitleSuffix: string;
    labels: string[];
    viewsSeriesK: number[];
    prevViewsSeriesK: number[];
    salesRevenueSeriesUsd: number[];
    ordersSeries: number[];
    currentBucketIndex: number;
    hasForecast: boolean;
    totalViews: number;
    totalSalesUsd: number;
    totalOrders: number;
    avgViewsK: number;
  };
  heatmapMatrix: number[][];
  channelParts: Array<{ label: string; value: number }>;
  channelTotal: number;
  channelDelta: number;
}

const RANGE_SCALES: Record<
  AnalyticsDateRange,
  {
    followerFactor: number;
    heatFactor: number;
    channelFactor: number;
    avgOrderUsd: number;
    ordersPer1kViews: number;
    followersDelta: number;
    viewsDelta: number;
    salesDelta: number;
    engagementDelta: number;
    engagementShift: number;
    channelDelta: number;
    scoreShift: number;
    scoreDelta: number;
  }
> = {
  '7d': {
    followerFactor: 0.068,
    heatFactor: 0.24,
    channelFactor: 0.14,
    avgOrderUsd: 215,
    ordersPer1kViews: 0.62,
    followersDelta: 0.046,
    viewsDelta: 0.182,
    salesDelta: 0.248,
    engagementDelta: 0.008,
    engagementShift: 0.6,
    channelDelta: 0.094,
    scoreShift: 2,
    scoreDelta: 3,
  },
  '30d': {
    followerFactor: 0.245,
    heatFactor: 0.68,
    channelFactor: 0.42,
    avgOrderUsd: 224,
    ordersPer1kViews: 0.56,
    followersDelta: 0.092,
    viewsDelta: 0.196,
    salesDelta: 0.224,
    engagementDelta: 0.01,
    engagementShift: 0.3,
    channelDelta: 0.106,
    scoreShift: 1,
    scoreDelta: 4,
  },
  ytd: {
    followerFactor: 1,
    heatFactor: 1,
    channelFactor: 1,
    avgOrderUsd: 232,
    ordersPer1kViews: 0.49,
    followersDelta: 0.148,
    viewsDelta: 0.214,
    salesDelta: 0.264,
    engagementDelta: 0.012,
    engagementShift: 0,
    channelDelta: 0.118,
    scoreShift: 0,
    scoreDelta: 4,
  },
};

function combineScopeSeries(
  table: Record<'video' | 'social', Record<'cur' | 'prev', number[]>>,
  scope: AnalyticsChannelScope,
  key: 'cur' | 'prev'
): number[] {
  if (scope !== 'all') {
    return table[scope][key].slice();
  }
  return table.video[key].map(
    (v, i) => +(v + (table.social[key][i] ?? 0)).toFixed(1)
  );
}

export function computeFilteredAnalytics(
  input: ComputeFilteredAnalyticsInput
): FilteredAnalyticsResult {
  const {
    scope,
    dateRange,
    yearMode,
    currentYear,
    currentMonthIndex,
    isAdmin,
    liveFollowers,
    liveViews,
    livePosts,
    liveAvgEngagement,
    connectedAccountsCount,
    fallbackAssetsCount,
    connectedChannelParts,
  } = input;

  const meta = getDateRangeMeta(dateRange);
  const cfg = RANGE_SCALES[dateRange];
  const liveBoostK = liveViews > 0 ? (liveViews / 1000) * cfg.channelFactor : 0;

  // 1. Time-series bucketing per date range
  let labels: string[];
  let curSeries: number[];
  let prevSeries: number[];
  let currentBucketIndex: number;
  let hasForecast = false;
  let title: string;
  let subtitleSuffix: string;

  if (dateRange === '7d') {
    labels = LABELS_7D;
    curSeries = combineScopeSeries(SERIES_7D, scope, 'cur');
    prevSeries = combineScopeSeries(SERIES_7D, scope, 'prev');
    currentBucketIndex = labels.length - 1;
    title = 'Daily Audience & Sales';
    subtitleSuffix = 'Last 7 days';
  } else if (dateRange === '30d') {
    labels = LABELS_30D;
    curSeries = combineScopeSeries(SERIES_30D, scope, 'cur');
    prevSeries = combineScopeSeries(SERIES_30D, scope, 'prev');
    currentBucketIndex = labels.length - 1;
    title = '30-Day Audience & Sales';
    subtitleSuffix = 'Last 30 days';
  } else {
    labels = MONTHS_SHORT;
    curSeries = combineScopeSeries(SERIES_YTD, scope, yearMode);
    prevSeries = combineScopeSeries(SERIES_YTD, scope, 'prev');
    currentBucketIndex = currentMonthIndex;
    hasForecast = yearMode === 'cur';
    title = 'Monthly Audience & Sales';
    subtitleSuffix = yearMode === 'cur' ? 'YTD' : `in ${currentYear - 1}`;
  }

  if (liveBoostK > 0 && (!hasForecast || yearMode === 'cur')) {
    const targetIdx = Math.min(curSeries.length - 1, currentBucketIndex);
    curSeries[targetIdx] = +(curSeries[targetIdx] + liveBoostK).toFixed(1);
  }

  // Sales conversion factor slightly varies by channel scope (video converts higher AOV)
  const scopeOrderMult = scope === 'video' ? 1.15 : scope === 'social' ? 0.92 : 1.0;
  const scopeAovMult = scope === 'video' ? 1.08 : scope === 'social' ? 0.94 : 1.0;

  const ordersSeries = curSeries.map((valK) =>
    Math.max(1, Math.round(valK * cfg.ordersPer1kViews * scopeOrderMult))
  );
  const salesRevenueSeriesUsd = ordersSeries.map((orders) =>
    Math.round(orders * cfg.avgOrderUsd * scopeAovMult)
  );

  const isForecastBucket = (idx: number) => hasForecast && idx > currentBucketIndex;
  const completedViewsK = curSeries.filter((_, idx) => !isForecastBucket(idx));
  const completedOrders = ordersSeries.filter((_, idx) => !isForecastBucket(idx));
  const completedSales = salesRevenueSeriesUsd.filter(
    (_, idx) => !isForecastBucket(idx)
  );

  const avgViewsK =
    completedViewsK.reduce((a, b) => a + b, 0) / Math.max(1, completedViewsK.length);
  const totalViews = Math.round(
    completedViewsK.reduce((a, b) => a + b, 0) * 1000
  );
  const totalOrders = completedOrders.reduce((a, b) => a + b, 0);
  const totalSalesUsd = completedSales.reduce((a, b) => a + b, 0);

  // 2. KPI tiles
  const baseFollowersYtd =
    liveFollowers > 0
      ? liveFollowers
      : scope === 'video'
        ? 4280
        : scope === 'social'
          ? 14820
          : 15103;
  const followers = Math.max(
    24,
    Math.round(baseFollowersYtd * cfg.followerFactor)
  );
  const followersMiniBars = [
    Math.round(followers * 0.72),
    Math.round(followers * 0.86),
    followers,
  ];

  const views = totalViews;
  const viewsSpark = completedViewsK.length >= 4 ? completedViewsK : curSeries;

  const targetRevenueUsd =
    dateRange === '7d' ? 4200 : dateRange === '30d' ? 16500 : 72000;
  const salesTargetShare = Math.min(
    0.98,
    Math.max(0.28, totalSalesUsd / Math.max(1, targetRevenueUsd))
  );

  const engagementRatePct = +(
    (liveAvgEngagement > 0 ? liveAvgEngagement : 4.8) +
    cfg.engagementShift +
    (scope === 'video' ? 0.4 : scope === 'social' ? -0.2 : 0)
  ).toFixed(1);

  const eqShift = dateRange === '7d' ? 0.06 : dateRange === '30d' ? 0.03 : 0;
  const eqBars = BASE_EQ[scope].map((v, idx) =>
    Math.min(0.98, Math.max(0.2, +(v + (idx % 2 === 0 ? eqShift : -eqShift / 2)).toFixed(2)))
  );

  const publishedAssets =
    livePosts > 0 ? livePosts : fallbackAssetsCount;

  // 3. Growth Readiness score
  const growthScore = Math.min(
    98,
    78 + connectedAccountsCount * 4 + (isAdmin ? 4 : 0) + cfg.scoreShift
  );

  // 4. Heatmap matrix dynamically scaled by date range & scope
  const rawHeat =
    scope !== 'all'
      ? BASE_HEAT[scope]
      : BASE_HEAT.video.map((row, r) =>
          row.map((val, c) => val + (BASE_HEAT.social[r]?.[c] ?? 0))
        );
  const heatmapMatrix = rawHeat.map((row, r) =>
    row.map((val, c) => {
      const wave =
        dateRange === '7d'
          ? 0.92 + ((r + c) % 3) * 0.08
          : dateRange === '30d'
            ? 0.96 + ((r * 2 + c) % 3) * 0.04
            : 1;
      return Math.max(12, Math.round(val * cfg.heatFactor * wave));
    })
  );

  // 5. Channel Reach Split donut
  const baseParts =
    connectedChannelParts.length > 0
      ? connectedChannelParts
      : scope === 'video'
        ? [
            { label: 'YouTube (@qeshawy)', value: 50400 },
            { label: 'Course VSL & Reels', value: 19200 },
            { label: 'Live Workshops', value: 11800 },
          ]
        : scope === 'social'
          ? [
              { label: 'LinkedIn Executive', value: 24600 },
              { label: 'Instagram & TikTok', value: 18200 },
              { label: 'WhatsApp & Web Direct', value: 12400 },
            ]
          : [
              { label: 'YouTube (@qeshawy)', value: 50400 },
              { label: 'LinkedIn Executive', value: 24600 },
              { label: 'Instagram & TikTok', value: 18200 },
            ];

  const channelParts = baseParts.map((part) => ({
    label: part.label,
    value: Math.max(10, Math.round(part.value * cfg.channelFactor)),
  }));
  const channelTotal = channelParts.reduce((s, p) => s + p.value, 0);

  return {
    dateRange,
    meta,
    kpis: {
      followersLabel: dateRange === 'ytd' ? 'Total Followers' : 'New Followers',
      followers,
      followersDelta: cfg.followersDelta,
      followersMiniBars,
      viewsLabel: 'Video & Social Views',
      views,
      viewsDelta: cfg.viewsDelta,
      viewsSpark,
      salesLabel: 'Course Sales Revenue',
      salesRevenueUsd: totalSalesUsd,
      salesOrders: totalOrders,
      salesDelta: cfg.salesDelta,
      salesTargetShare,
      engagementRatePct,
      engagementDelta: cfg.engagementDelta,
      eqBars,
      publishedAssets,
    },
    growthScore,
    growthScoreDelta: cfg.scoreDelta,
    chart: {
      title,
      subtitleSuffix,
      labels,
      viewsSeriesK: curSeries,
      prevViewsSeriesK: prevSeries,
      salesRevenueSeriesUsd,
      ordersSeries,
      currentBucketIndex,
      hasForecast,
      totalViews,
      totalSalesUsd,
      totalOrders,
      avgViewsK,
    },
    heatmapMatrix,
    channelParts,
    channelTotal,
    channelDelta: cfg.channelDelta,
  };
}
