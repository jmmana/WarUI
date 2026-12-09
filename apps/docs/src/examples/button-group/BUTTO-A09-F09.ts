import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F09',
    title: 'Resize and container responsiveness',
    description:
      'Uses a shared ResizeObserver, skips hidden 0x0 containers, deduplicates unchanged sizes, and adapts detail when narrower than min-size in resize-mode="adapt".',
    expectedBehavior:
      'Resizing the container below min-size switches the group to compact mode without flicker while keeping reading order intact.',
    controls: [
      {
        name: 'width',
        label: 'Container width (px)',
        type: 'number',
        default: 360,
        min: 120,
        max: 600,
      },
      {
        name: 'minSize',
        label: 'min-size (px)',
        type: 'number',
        default: 260,
        min: 100,
        max: 500,
      },
    ],
    async render(target, { width, minSize }) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.inlineSize = `${Math.max(120, Number(width) || 360)}px`;
      box.style.maxInlineSize = '100%';
      const group = groupOf(
        doc,
        ['Left', 'Center', 'Right'],
        [
          ['label', 'Alignment'],
          ['resize-mode', 'adapt'],
          ['min-size', String(minSize)],
          ['responsive', 'wrap'],
          ['breakpoint', String(minSize)],
        ],
      ) as WarButtonGroup;
      const caption = doc.createElement('span');
      caption.slot = 'caption';
      caption.textContent = 'Hides in compact mode';
      group.append(caption);
      box.append(group);
      target.append(box);
      await group.updateComplete;
    },
  },
  (frame) =>
    groupSource(
      frame,
      ['Left', 'Center', 'Right'],
      [
        ['label', 'Alignment'],
        ['resize-mode', 'adapt'],
        ['min-size', '260'],
      ],
    ),
);
