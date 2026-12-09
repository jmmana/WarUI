import { advance, progressFeatures } from './progress-bar-features.js';

export const progressA07 = progressFeatures('A07', {
  F02: {
    title: 'Keyboard map',
    text: 'Arrows, Page keys, Home and End change the value.',
    props: { value: 50, interactive: true, 'show-value': true },
  },
  F03: {
    title: 'Focus management',
    text: 'Only operable bars take focus.',
    props: { value: 50 },
    actions: [
      ['Toggle interactive', (el) => (el.interactive = !el.interactive)],
    ],
  },
  F05: {
    title: 'Data as text alternative',
    text: 'A hidden table repeats every value.',
    props: {
      'text-alternative': true,
      legend: true,
      segments: [
        { value: 40, label: 'Photos' },
        { value: 25, label: 'Music' },
      ],
    },
  },
  F06: {
    title: 'Item-level semantics',
    text: 'Every part has its own name.',
    props: {
      segments: [{ value: 40, label: 'Photos' }],
      markers: [{ value: 80, label: 'Warning' }],
    },
  },
  F07: {
    title: 'Pointer-free alternatives',
    text: 'Real buttons do every action.',
    props: { value: 35, controls: true },
  },
  F08: {
    title: 'Tooltips and hover content',
    text: 'Focus or hover shows details.',
    props: { value: 35, markers: [{ value: 50, label: 'Half way' }] },
  },
  F09: {
    title: 'High contrast and forced colours',
    text: 'System colours keep the bar visible.',
    props: { value: 60, size: 'lg' },
  },
  F10: {
    title: 'Reduced motion',
    text: 'Motion stops when the system asks.',
    props: { indeterminate: true },
  },
  F11: {
    title: 'Touch and magnification',
    text: 'The touch target is 44px tall.',
    props: { value: 50, interactive: true, size: 'sm' },
  },
  F12: {
    title: 'Descriptions of change over time',
    text: 'Announcements include how much changed.',
    props: { value: 10, 'describe-changes': true, 'show-value': true },
    actions: [advance],
  },
});
