import { detailValue, type FormBinding } from './form-library-example.js';

const fruit = ['Apple', 'Banana', 'Cherry'];
const slide = (title: string, color: string) => ({
  type: 'image' as const,
  title,
  alt: title,
  src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="${color}"/></svg>`)}`,
});
const index = (element: HTMLElement) =>
  (element as HTMLElement & { index: number }).index;

export const formBindings = {
  'list-box': {
    prop: 'value',
    event: 'war-change',
    reactEvent: 'onChange',
    wrapper: 'WarListBox',
    props: { label: 'Fruit', items: fruit, multiple: true },
    initial: ['Apple'],
    external: ['Cherry'],
    read: detailValue,
  },
  'range-slider': {
    prop: 'value',
    event: 'war-change',
    reactEvent: 'onChange',
    wrapper: 'WarRangeSlider',
    props: { label: 'Price', min: 0, max: 100 },
    initial: [20, 60],
    external: [30, 80],
    read: detailValue,
  },
  'input-group': {
    prop: 'values',
    event: 'war-change',
    reactEvent: 'onChange',
    wrapper: 'WarInputGroup',
    props: {
      label: 'Full name',
      schema: {
        label: 'Full name',
        fields: [
          { name: 'first', label: 'First name' },
          { name: 'last', label: 'Last name' },
        ],
      },
    },
    initial: { first: 'Ada', last: 'Lovelace' },
    external: { first: 'Grace', last: 'Hopper' },
    read: (element) =>
      (element as HTMLElement & { values: Record<string, string> }).values,
  },
  lightbox: {
    prop: 'index',
    event: 'war-change',
    reactEvent: 'onChange',
    wrapper: 'WarLightbox',
    props: {
      label: 'Cover photo',
      items: [slide('Sea', '#2563eb'), slide('Forest', '#15803d')],
    },
    initial: 0,
    external: 1,
    read: index,
  },
  timeline: {
    prop: 'value',
    event: 'war-value-change',
    reactEvent: 'onValueChange',
    wrapper: 'WarTimeline',
    props: {
      label: 'Milestone',
      events: [
        { id: 'plan', title: 'Planning', start: '2026-01-05' },
        { id: 'beta', title: 'Beta', start: '2026-04-20' },
      ],
    },
    initial: 'plan',
    external: 'beta',
    read: (_, detail) => detail,
  },
  tour: {
    prop: 'index',
    event: 'war-step-change',
    reactEvent: 'onStepChange',
    wrapper: 'WarTour',
    props: {
      steps: [
        { title: 'Welcome', text: 'The first step.' },
        { title: 'Reports', text: 'The second step.' },
      ],
    },
    initial: 0,
    external: 1,
    read: index,
  },
} satisfies Record<string, FormBinding>;
