import { advance, progressFeatures } from './progress-bar-features.js';

export const progressA04 = progressFeatures('A04', {
  F01: {
    title: 'Linear bar sizes and thickness',
    text: 'Three sizes, or any thickness token.',
    props: { value: 60, size: 'sm' },
    actions: [
      ['sm', (el) => (el.size = 'sm')],
      ['md', (el) => (el.size = 'md')],
      ['lg', (el) => (el.size = 'lg')],
    ],
  },
  F02: {
    title: 'Circular and ring progress',
    text: 'A ring shows the same value.',
    props: { value: 65, shape: 'circle' },
    actions: [advance],
  },
  F03: {
    title: 'Semi-circle and gauge shape',
    text: 'A half ring works as a gauge.',
    props: { value: 65, shape: 'semicircle', 'show-value': true },
    actions: [advance],
  },
  F04: {
    title: 'Striped and animated fills',
    text: 'Stripes move to show activity.',
    props: { value: 70, striped: true, animated: true, size: 'lg' },
  },
  F05: {
    title: 'Gradient and colour fills',
    text: 'Fill with a token colour or a gradient.',
    props: { value: 80, color: 'warning' },
    actions: [
      [
        'Gradient',
        (el) => {
          el.color = '';
          el.gradient = true;
        },
      ],
      [
        'Success',
        (el) => {
          el.gradient = false;
          el.color = 'success';
        },
      ],
    ],
  },
  F06: {
    title: 'Segmented and block style',
    text: 'The track is drawn as blocks.',
    props: { value: 60, shape: 'blocks', blocks: 12 },
    actions: [advance],
  },
  F07: {
    title: 'Steps and stepper shape',
    text: 'Named steps under a block track.',
    props: {
      shape: 'blocks',
      blocks: 3,
      steps: [
        { value: 1, label: 'Account' },
        { value: 1, label: 'Profile' },
        { value: 1, label: 'Done' },
      ],
      'current-step': 1,
    },
    actions: [
      ['Next', (el) => (el.currentStep = ((el.currentStep ?? 0) + 1) % 4)],
    ],
  },
  F08: {
    title: 'Indeterminate styles',
    text: 'Slide, pulse or stripes.',
    props: { indeterminate: true },
    actions: [
      ['slide', (el) => (el.indeterminateStyle = 'slide')],
      ['pulse', (el) => (el.indeterminateStyle = 'pulse')],
      ['stripes', (el) => (el.indeterminateStyle = 'stripes')],
    ],
  },
  F09: {
    title: 'Thin page loaders and top bars',
    text: 'A thin bar pinned to the top of the page.',
    props: { value: 40, shape: 'top', 'auto-hide': 500 },
    actions: [advance],
  },
  F10: {
    title: 'Skeleton and shimmer companions',
    text: 'A shimmer matches loading placeholders.',
    props: { indeterminate: true, shimmer: true, size: 'lg' },
  },
  F11: {
    title: 'Pattern and texture for accessibility',
    text: 'Textures separate parts without colour.',
    props: {
      pattern: true,
      legend: true,
      size: 'lg',
      segments: [
        { value: 30, label: 'A' },
        { value: 30, label: 'B' },
        { value: 30, label: 'C' },
      ],
    },
  },
  F12: {
    title: 'Responsive and container sizing',
    text: 'Narrow containers drop secondary text.',
    props: {
      value: 55,
      heading: 'Quota',
      description: 'Hidden when narrow',
      'show-value': true,
    },
    actions: [
      ['Narrow', (el) => (el.style.maxInlineSize = '10rem')],
      ['Wide', (el) => (el.style.maxInlineSize = '')],
    ],
  },
});
