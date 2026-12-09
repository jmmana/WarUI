import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F15',
  'Dismiss behaviour with pending changes',
  'Choose what closing does with unconfirmed choices: discard, apply or keep.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: { confirmSelection: true },
    actions: {
      discard: (el) => (el.pendingDismiss = 'discard'),
      apply: (el) => (el.pendingDismiss = 'apply'),
      keep: (el) => (el.pendingDismiss = 'keep'),
    },
    events: ['war-dismiss', 'war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
