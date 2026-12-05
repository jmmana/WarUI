import type { WarChip } from '@warlockcode/warui';
import {
  chip,
  chipExample,
  chipSource,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F04',
    title: 'Memory and cleanup',
    description:
      'Releases listeners, timers and shared observer subscriptions on disconnect, survives repeated mount/unmount cycles cleanly, and restores focus when destroy() removes a focused chip.',
    expectedBehavior:
      'After mount/unmount cycles, active observer targets return to baseline and the re-attached chip still works.',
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
      const { WarChip: ChipCtor } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const before = ChipCtor.observerStats();
      const stage = doc.createElement('div');
      const count = Math.max(1, Math.min(500, Number(cycles) || 1));
      for (let i = 0; i < count; i += 1) {
        const temp = chip(doc, '', [
          ['label', `Temp ${i}`],
          ['resize-mode', 'observe'],
        ]) as WarChip;
        stage.append(temp);
        temp.destroy();
      }
      const surviving = chip(doc, '', [
        ['label', 'Re-attached'],
        ['clickable', true],
      ]) as WarChip;
      stage.append(surviving);
      surviving.remove();
      const after = ChipCtor.observerStats();
      const info = readout(
        doc,
        `cycles: ${count} · resizeTargets before/after: ${before.resizeTargets}/${after.resizeTargets} · visibilityTargets before/after: ${before.visibilityTargets}/${after.visibilityTargets}`,
      );
      target.append(row(doc, surviving), info);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Re-attached'],
      ['clickable', true],
    ]),
);
