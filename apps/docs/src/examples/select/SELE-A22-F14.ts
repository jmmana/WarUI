import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F14',
  'Dirty-state indicator and Apply enablement',
  'Done is enabled only with changes and the footer counts additions plus removals.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: {
      confirmSelection: true,
      disableApplyWhenPristine: true,
      showPendingChanges: true,
    },
    state: (el) =>
      `pending changes: ${String(el.pendingChangeCount)}, value: ${JSON.stringify(el.getValue())}`,
  },
);
