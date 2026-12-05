import type { WarChip } from '@warlockcode/warui';
import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  slotted,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F09',
    title: 'Resize and container responsiveness',
    description:
      'Uses a single shared ResizeObserver to observe container dimensions, skipping hidden (0x0) and unchanged notifications, and adapts detail below min-size when resize-mode="adapt".',
    expectedBehavior:
      'Shrinking the container below min-size drops secondary detail without flicker while preserving the label and reading order.',
    controls: [
      {
        name: 'width',
        label: 'Container width (px)',
        type: 'number',
        default: 220,
        min: 80,
        max: 360,
      },
      choice('resizeMode', 'Resize mode', 'adapt', [
        'none',
        'observe',
        'adapt',
      ]),
    ],
    async render(target, { width, resizeMode }) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.inlineSize = `${Math.max(80, Number(width) || 220)}px`;
      box.style.padding = 'var(--war-space-xs)';
      box.style.border = 'var(--war-border-width) dashed var(--war-color-border)';
      const el = chip(doc, '', [
        ['label', 'Deployment'],
        ['count', '8'],
        ['resize-mode', String(resizeMode)],
        ['min-size', '150'],
      ]) as WarChip;
      el.style.inlineSize = '100%';
      el.append(slotted(doc, 'secondary', 'us-east-1'));
      box.append(el);
      const info = readout(doc, '');
      target.append(box, info);
      await el.updateComplete;
      info.textContent = `container: ${box.style.inlineSize} · resizeMode: ${el.resizeMode} · minSize: ${el.minSize} px · compact: ${String(el.getState().compact)}`;
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Deployment'],
      ['resize-mode', 'adapt'],
      ['min-size', '150'],
    ]),
);
