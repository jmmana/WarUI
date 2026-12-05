import {
  check,
  chip,
  chipExample,
  chipSource,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F05',
    title: 'Many instances on one page',
    description:
      'Shares stylesheets, number formatters and observers across hundreds of WarChip instances and defers heavy decorative parts with lazy-parts until visible.',
    expectedBehavior:
      'Metrics show low cost per instance and at most one shared visibility observer across all chips.',
    controls: [
      {
        name: 'instances',
        label: 'Instance count',
        type: 'number',
        default: 60,
        min: 10,
        max: 250,
      },
      check('lazyParts', 'Lazy parts', true),
    ],
    async render(target, { instances, lazyParts }) {
      const { WarChip: ChipCtor } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const total = Math.max(10, Math.min(250, Number(instances) || 60));
      const start = performance.now();
      const items = Array.from({ length: total }, (_, i) =>
        chip(doc, '', [
          ['label', `Tag ${i + 1}`],
          ['count', String(i + 1)],
          ...(lazyParts ? ([['lazy-parts', true]] as [string, true][]) : []),
        ]),
      );
      const grid = row(doc, ...items.slice(0, 12));
      const hiddenPool = doc.createElement('div');
      hiddenPool.hidden = true;
      hiddenPool.append(...items.slice(12));
      target.append(grid, hiddenPool);
      const elapsed = performance.now() - start;
      const stats = ChipCtor.observerStats();
      target.append(
        readout(
          doc,
          `created: ${total} chips in ${elapsed.toFixed(1)} ms (${(elapsed / total).toFixed(2)} ms/chip) · shared visibility observers: ${stats.visibilityObservers}`,
        ),
      );
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Tag 1'],
      ['lazy-parts', true],
    ]),
);
