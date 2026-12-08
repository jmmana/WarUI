import { advance, progressFeatures } from './progress-bar-features.js';

export const progressA11 = progressFeatures('A11', {
  F01: {
    title: 'Rendering cost and frame budget',
    text: 'Changes batch into one render.',
    props: { value: 40 },
    actions: [
      [
        'Many writes',
        (el) => {
          for (let i = 0; i < 500; i++) el.value = i % 100;
        },
      ],
    ],
  },
  F02: {
    title: 'Large data sets',
    text: 'Hundreds of parts still draw.',
    props: { label: 'Parts' },
    setup(element) {
      element.segments = Array.from({ length: 200 }, () => ({ value: 0.4 }));
    },
  },
  F03: {
    title: 'Incremental updates and animation',
    text: 'Only changed nodes are touched.',
    props: { value: 10 },
    actions: [advance],
  },
  F04: {
    title: 'Memory and cleanup',
    text: 'Timers stop when the bar is removed.',
    props: { value: 40, 'show-elapsed': true },
    actions: [['Remove', (el) => el.remove()]],
  },
  F05: {
    title: 'Many instances on one page',
    text: 'Fifty independent bars.',
    props: { value: 2, size: 'sm' },
    setup(element, target) {
      for (let i = 2; i <= 50; i++) {
        const next = element.cloneNode() as typeof element;
        next.value = i * 2;
        target.append(next);
      }
    },
  },
  F06: {
    title: 'Lazy loading of features',
    text: 'Optional parts render only when asked.',
    props: { value: 40 },
    actions: [
      ['Add table', (el) => (el.textAlternative = true)],
      ['Add buttons', (el) => (el.controls = true)],
    ],
  },
  F07: {
    title: 'Error boundaries and recovery',
    text: 'Retry recovers from a failure.',
    props: { value: 40, status: 'error', controls: true },
  },
  F08: {
    title: 'Empty, loading and invalid data states',
    text: 'Invalid input is reported, not drawn.',
    props: { value: 'abc' },
    actions: [
      ['Valid value', (el) => (el.value = 40)],
      ['Loading', (el) => (el.indeterminate = true)],
    ],
  },
  F09: {
    title: 'Resize and container responsiveness',
    text: 'Resize the box to see text adapt.',
    props: {
      value: 40,
      heading: 'Resize me',
      caption: 'Hidden when narrow',
      style: 'resize: horizontal; overflow: auto',
    },
  },
  F10: {
    title: 'Test hooks and stable selectors',
    text: 'data-testid and parts stay stable.',
    props: { value: 40 },
  },
  F11: {
    title: 'Deterministic output and fake time',
    text: 'An injected clock makes output repeatable.',
    props: { value: 40 },
    setup(element) {
      element.clock = () => 0;
      element.showElapsed = true;
    },
  },
  F12: {
    title: 'Visual regression and diagnostics',
    text: 'snapshot() backs visual checks.',
    props: { value: 40 },
    setup(element, target) {
      const output = target.ownerDocument.createElement('pre');
      void element.updateComplete.then(() => {
        output.textContent = JSON.stringify(element.snapshot());
      });
      target.append(output);
    },
  },
});
