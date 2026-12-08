import { advance, progressFeatures } from './progress-bar-features.js';

export const progressA01 = progressFeatures('A01', {
  F04: {
    title: 'Percent calculation and rounding',
    text: 'The percent never reads 100 early.',
    props: { value: 99.96, 'show-value': true, 'percent-precision': 1 },
    actions: [
      ['Precision 0', (el) => (el.percentPrecision = 0)],
      ['Precision 2', (el) => (el.percentPrecision = 2)],
    ],
  },
  F05: {
    title: 'Step-based progress',
    text: 'The bar moves by weighted steps.',
    props: {
      steps: [
        { value: 1, label: 'Cart' },
        { value: 2, label: 'Address' },
        { value: 1, label: 'Pay' },
      ],
      'current-step': 1,
    },
    actions: [
      ['Next step', (el) => (el.currentStep = ((el.currentStep ?? 0) + 1) % 4)],
    ],
  },
  F06: {
    title: 'Completion and success state',
    text: 'Reaching the maximum turns the bar into success.',
    props: { value: 80, 'show-value': true, 'show-state-icon': true },
    actions: [advance],
  },
  F08: {
    title: 'Paused and cancelled states',
    text: 'Built-in buttons pause, resume, cancel and retry.',
    props: { value: 45, controls: true, 'show-state-icon': true },
  },
  F09: {
    title: 'Indeterminate to determinate transition',
    text: 'The same bar switches once the size is known.',
    props: { indeterminate: true },
    actions: [
      [
        'Size known',
        (el) => {
          el.indeterminate = false;
          el.value = 35;
        },
      ],
    ],
  },
  F10: {
    title: 'Value smoothing and throttling',
    text: 'Rapid updates are painted at most twice a second.',
    props: { throttle: 500, 'show-value': true },
    actions: [
      [
        'Burst',
        (el) => {
          for (let i = 1; i <= 90; i++) el.value = i;
        },
      ],
    ],
  },
  F11: {
    title: 'Monotonic and reversible values',
    text: 'A monotonic bar ignores lower values.',
    props: { value: 60, monotonic: true, 'show-value': true },
    actions: [
      ['Send 20', (el) => (el.value = 20)],
      ['Toggle monotonic', (el) => (el.monotonic = !el.monotonic)],
    ],
  },
  F12: {
    title: 'Programmatic control',
    text: 'Methods drive the bar.',
    props: { value: 20, 'show-value': true },
    actions: [
      ['increment(10)', (el) => el.increment(10)],
      ['complete()', (el) => el.complete()],
      ['fail()', (el) => el.fail()],
      ['reset()', (el) => el.reset()],
    ],
  },
});
