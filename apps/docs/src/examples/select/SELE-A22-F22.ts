import { selectDemo, multi, later } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F22',
  'Cancellable before-action events',
  'Listeners can refuse or delay select-all, clear-all and apply.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: { selectAll: true, showClearAll: true, value: metrics.slice(0, 3) },
    setup: (el) => {
      for (const name of ['war-before-select-all', 'war-before-clear-all'])
        el.addEventListener(name, (event) => {
          const { detail } = event as CustomEvent<{
            waitUntil(answer: Promise<boolean>): void;
          }>;
          if (el.dataset.veto === 'deny') event.preventDefault();
          if (el.dataset.veto === 'later') detail.waitUntil(later(true, 800));
        });
    },
    actions: {
      allow: (el) => (el.dataset.veto = 'allow'),
      deny: (el) => (el.dataset.veto = 'deny'),
      'async yes': (el) => (el.dataset.veto = 'later'),
    },
    events: ['war-before-clear-all', 'war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
