import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const today = 1710460800000; // 2024-03-15, a Friday
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});

const counter = { n: 0 };
const extras: Record<string, (h: Harness) => void> = {
  reload: (h) => {
    h.button('invalidateMeta()', () => h.el.invalidateMeta());
  },
  perf: (h) => {
    h.button('Resolver calls', () => h.log(String(counter.n)));
    h.button('Redraw', () => h.el.refreshCells());
  },
};

export const rangeDemos13: Record<string, Feature> = {
  'DATE-A12-F04': {
    title: 'Per-day metadata map',
    behaviour:
      'dayMeta attaches dots, a badge, a price, a category and a tooltip to specific days.',
    props: range({
      dayMeta: {
        '2024-03-12': {
          dots: ['a', 'b'],
          badge: 3,
          tooltip: 'Busy day',
          category: 'busy',
        },
        '2024-03-13': { price: '$80', category: 'cheap', value: 80 },
        '2024-03-14': { price: '$140', value: 140 },
        '2024-03-18': { value: 20 },
      },
    }),
  },
  'DATE-A12-F08': {
    title: 'Holiday highlighting',
    behaviour:
      'holidays marks days with a dot or background; disableHolidays also blocks them.',
    props: range({
      holidays: { '2024-03-19': 'Saint Joseph', '2024-03-29': 'Good Friday' },
      holidayDisplay: 'background',
      disableHolidays: true,
      annotationAnnouncement: true,
    }),
  },
  'DATE-A12-F09': {
    title: 'Special-day categories with legend',
    behaviour: 'Categories share colours and appear in a legend.',
    props: range({
      dayMeta: {
        '2024-03-12': {
          dots: ['a', 'b'],
          badge: 3,
          tooltip: 'Busy day',
          category: 'busy',
        },
        '2024-03-13': { price: '$80', category: 'cheap', value: 80 },
        '2024-03-14': { price: '$140', value: 140 },
        '2024-03-18': { value: 20 },
      },
      dayCategories: { busy: { label: 'Busy' }, cheap: { label: 'Cheap' } },
      showLegend: true,
      legendPosition: 'bottom',
    }),
  },
  'DATE-A12-F11': {
    title: 'Simple day tooltips',
    behaviour: 'Hover or focus 12 March: the tooltip appears after the delay.',
    props: range({
      dayMeta: {
        '2024-03-12': {
          dots: ['a', 'b'],
          badge: 3,
          tooltip: 'Busy day',
          category: 'busy',
        },
        '2024-03-13': { price: '$80', category: 'cheap', value: 80 },
        '2024-03-14': { price: '$140', value: 140 },
        '2024-03-18': { value: 20 },
      },
      dayTooltip: true,
      tooltipDelay: 150,
    }),
  },
  'DATE-A12-F12': {
    title: 'Rich and async tooltip templates',
    behaviour:
      'Tooltips load text on demand (cached) and render through tooltipTemplate.',
    props: range({
      dayMeta: {
        '2024-03-12': {
          dots: ['a', 'b'],
          badge: 3,
          tooltip: 'Busy day',
          category: 'busy',
        },
        '2024-03-13': { price: '$80', category: 'cheap', value: 80 },
        '2024-03-14': { price: '$140', value: 140 },
        '2024-03-18': { value: 20 },
      },
      dayTooltip: true,
      tooltipDelay: 100,
      tooltipLoader: async (d: string) => `Loaded for ${d}`,
      tooltipTemplate: (d: string, m: unknown, t?: string) => t ?? 'Loading...',
    }),
  },
  'DATE-A12-F14': {
    title: 'Automatic annotation announcements',
    behaviour:
      "Each day's accessible name includes its holiday, category, badge and price.",
    props: range({
      dayMeta: {
        '2024-03-12': {
          dots: ['a', 'b'],
          badge: 3,
          tooltip: 'Busy day',
          category: 'busy',
        },
        '2024-03-13': { price: '$80', category: 'cheap', value: 80 },
        '2024-03-14': { price: '$140', value: 140 },
        '2024-03-18': { value: 20 },
      },
      annotationAnnouncement: true,
      dayCategories: { busy: { label: 'Busy' } },
    }),
  },
  'DATE-A12-F16': {
    title: 'Month caption template',
    behaviour: 'The caption is rendered by monthCaptionTemplate.',
    props: range({
      monthCaptionTemplate: (c: { label: string }) => `Caption: ${c.label}`,
    }),
  },
  'DATE-A12-F17': {
    title: 'Per-month footer slot',
    behaviour: 'Each month gets a footer from monthFooterTemplate.',
    props: range({
      monthFooterTemplate: (c: { month: number }) =>
        `Footer for month ${c.month}`,
    }),
  },
  'DATE-A12-F21': {
    title: 'Heatmap background intensity',
    behaviour:
      'Days with a value are shaded by intensity (5 steps, with a legend).',
    props: range({
      dayMeta: {
        '2024-03-12': {
          dots: ['a', 'b'],
          badge: 3,
          tooltip: 'Busy day',
          category: 'busy',
        },
        '2024-03-13': { price: '$80', category: 'cheap', value: 80 },
        '2024-03-14': { price: '$140', value: 140 },
        '2024-03-18': { value: 20 },
      },
      heatmap: { steps: 5, legend: true },
      showLegend: true,
    }),
  },
  'DATE-A12-F22': {
    title: 'Annotation layout regions',
    behaviour:
      'annotationPlacement = corner moves the badge to the cell corner.',
    props: range({
      dayMeta: {
        '2024-03-12': {
          dots: ['a', 'b'],
          badge: 3,
          tooltip: 'Busy day',
          category: 'busy',
        },
        '2024-03-13': { price: '$80', category: 'cheap', value: 80 },
        '2024-03-14': { price: '$140', value: 140 },
        '2024-03-18': { value: 20 },
      },
      annotationPlacement: 'corner',
    }),
  },
  'DATE-A12-F23': {
    title: 'Async metadata loading per visible range',
    behaviour:
      'Metadata is fetched for each month shown; invalidateMeta() reloads it.',
    props: range({
      dayMetaLoader: async () => ({ '2024-03-20': { badge: 'x' } }),
    }),
    setup: extras.reload!,
  },
  'DATE-A12-F24': {
    title: 'Annotation theming tokens and high-contrast support',
    behaviour:
      'Set --war-drp-dot-color, --war-drp-badge-bg, --war-drp-holiday-color and --war-drp-heat-N; forced-colors mode gets system colours.',
    props: range({
      dayMeta: {
        '2024-03-12': {
          dots: ['a', 'b'],
          badge: 3,
          tooltip: 'Busy day',
          category: 'busy',
        },
        '2024-03-13': { price: '$80', category: 'cheap', value: 80 },
        '2024-03-14': { price: '$140', value: 140 },
        '2024-03-18': { value: 20 },
      },
      holidays: { '2024-03-19': 'Holiday' },
    }),
  },
  'DATE-A12-F25': {
    title: 'Template performance at scale',
    behaviour:
      'dayRenderKey memoises the resolver: the log counts resolver calls.',
    props: range({
      dayMetaResolver: (d: string) => {
        counter.n++;
        return d.endsWith('5') ? { badge: '5' } : undefined;
      },
      dayRenderKey: () => 'v1',
    }),
    setup: extras.perf!,
  },
  'DATE-A12-F26': {
    title: 'Framework slot parity and SSR-safe templates',
    behaviour:
      'weekdayHeaderTemplate and footerTemplate are plain functions, so every adapter can pass them.',
    props: range({
      weekdayHeaderTemplate: (c: { label: string }) => c.label.toUpperCase(),
      footerTemplate: () => 'Footer content',
    }),
  },
};
