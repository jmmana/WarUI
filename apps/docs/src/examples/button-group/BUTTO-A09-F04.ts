import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F04',
    title: 'Memory and cleanup',
    description:
      'Releases shared observers, timers, listeners and event buffers on disconnect or destroy(), and survives repeated mount/unmount cycles without leaking.',
    expectedBehavior:
      'After running mount/unmount cycles, active observer target counts return to baseline.',
    controls: [
      {
        name: 'cycles',
        label: 'Mount cycles',
        type: 'number',
        default: 50,
        min: 1,
        max: 500,
      },
    ],
    async render(target, { cycles }) {
      const { WarButtonGroup: GroupCtor } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const before = GroupCtor.observerStats().resizeTargets;
      const count = Math.max(1, Math.min(500, Number(cycles) || 50));
      const transient = groupOf(doc, ['Cut', 'Copy'], [
        ['label', 'Transient'],
      ]) as WarButtonGroup;
      for (let i = 0; i < count; i += 1) {
        target.append(transient);
        transient.remove();
      }
      const after = GroupCtor.observerStats().resizeTargets;
      const live = groupOf(doc, ['Cut', 'Copy', 'Paste'], [
        ['label', 'Actions'],
      ]) as WarButtonGroup;
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      out.textContent = `cycles: ${count} · resizeTargets before: ${before} · after cleanup: ${after}`;
      target.append(live, out);
      await live.updateComplete;
    },
  },
  (frame) =>
    groupSource(frame, ['Cut', 'Copy', 'Paste'], [['label', 'Actions']]),
);
