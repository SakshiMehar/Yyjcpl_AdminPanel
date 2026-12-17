/**
 * Chart colours. Categorical hues are assigned in this fixed order (never cycled
 * or re-ordered by rank) – an order validated for colour-blind separation.
 * A series keeps its colour when filters change the number of series.
 */
export const SERIES_COLORS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'] as const;

export const CHART = {
  grid: 'var(--chart-grid, #e2e8f0)',
  axis: 'var(--chart-axis, #94a3b8)',
  text: 'var(--text-secondary, #64748b)',
  surface: 'var(--card-bg, #ffffff)',
} as const;

export const seriesColor = (index: number) => SERIES_COLORS[Math.min(index, SERIES_COLORS.length - 1)];
