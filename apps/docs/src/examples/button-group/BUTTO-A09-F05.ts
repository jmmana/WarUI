import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F05',
    title: 'Many instances on one page',
    description:
      'Shares a single ResizeObserver and IntersectionObserver across all WarButtonGroup instances and defers heavy shadow parts until visible when lazy-parts is set.',
    expectedBehavior:
      'Mounting many groups keeps shared observer counts flat and renders accessible controls immediately.',
    controls: [
      {
        name: 'instances',
        label: 'Instance count',
        type: 'number',
        default: 12,
        min: 1,
        max: 60,
      },
    ],
    async render(target, { instances }) {
      const { WarButtonGroup: GroupCtor } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const count = Math.max(1, Math.min(60, Number(instances) || 12));
      const grid = doc.createElement('div');
      grid.style.display = 'flex';
      grid.style.flexWrap = 'wrap';
      grid.style.gap = '0.5rem';
      const groups: WarButtonGroup[] = [];
      for (let i = 0; i < count; i += 1) {
        const g = groupOf(
          doc,
          ['On', 'Off'],
          [
            ['label', `Tile ${i + 1}`],
            ['hide-label', true],
            ['size', 'sm'],
            ['lazy-parts', true],
          ],
        ) as WarButtonGroup;
        groups.push(g);
        grid.append(g);
      }
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      target.append(grid, out);
      await Promise.all(groups.map((g) => g.updateComplete));
      const stats = GroupCtor.observerStats();
      out.textContent = `instances: ${count} · shared resizeObservers: ${stats.resizeObservers} (targets: ${stats.resizeTargets}) · visibilityObservers: ${stats.visibilityObservers}`;
    },
  },
  (frame) =>
    groupSource(
      frame,
      ['On', 'Off'],
      [
        ['label', 'Tile 1'],
        ['size', 'sm'],
        ['lazy-parts', true],
      ],
    ),
);
