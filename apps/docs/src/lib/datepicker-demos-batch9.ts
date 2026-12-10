import { html } from 'lit';
import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
};
const range = {
  ...base,
  selection: 'range',
  defaultValue: undefined,
  defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
};

export const batch9Demos: Record<string, Feature> = {
  'DATE-A10-F01': {
    title: 'Custom day cell template',
    behaviour:
      'renderDayCell draws every day: weekends get a star next to the number.',
    props: {
      ...base,
      renderDayCell: (c: { label: string; date: Date }) =>
        html`<span data-custom
          >${c.label}${[0, 6].includes(c.date.getUTCDay()) ? '*' : ''}</span
        >`,
    },
  },
  'DATE-A10-F15': {
    title: 'Month cell customization',
    behaviour:
      'In the month view each cell is drawn by renderMonthCell: the selected month is marked with a dot.',
    props: {
      ...base,
      startView: 'month',
      renderMonthCell: (c: { label: string; isSelected: boolean }) =>
        html`<span data-month-cell
          >${c.label}${c.isSelected ? ' •' : ''}</span
        >`,
    },
  },
  'DATE-A10-F16': {
    title: 'Year cell customization',
    behaviour:
      'In the year view each cell is drawn by renderYearCell: the selected year is bold.',
    props: {
      ...base,
      startView: 'year',
      renderYearCell: (c: { label: string; isSelected: boolean }) =>
        html`<span data-year-cell
          >${c.isSelected ? html`<b>${c.label}</b>` : c.label}</span
        >`,
    },
  },
  'DATE-A10-F22': {
    title: 'Range-mode cell rendering',
    behaviour:
      'The cell context carries rangePosition, so the template can mark start, middle and end days.',
    props: {
      ...range,
      renderDayCell: (c: { label: string; rangePosition?: string }) =>
        html`<span data-pos=${c.rangePosition ?? 'none'}>${c.label}</span>`,
    },
  },
  'DATE-A10-F25': {
    title: 'RTL and locale-aware custom cells',
    behaviour:
      'The cell context carries locale and dir so templates can mirror and localise their own content.',
    props: {
      ...base,
      locale: 'ar',
      directionSource: 'locale',
      renderDayCell: (c: { label: string; dir: string; locale: string }) =>
        html`<span data-dir=${c.dir} data-locale=${c.locale}>${c.label}</span>`,
    },
  },
};
