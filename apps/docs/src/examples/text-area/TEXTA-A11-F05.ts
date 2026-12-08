import {
  getTextAreaSharedObserverStats,
  type WarTextArea,
} from '@warlockcode/warui';
import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A11-F05',
    title: 'Many instances on one page',
    description:
      'Scales smoothly to hundreds of dashboard instances by sharing styles, `Intl` formatters, and observers while deferring heavy parts until visible.',
    expectedBehavior:
      'All mounted instances share a single `ResizeObserver` and `IntersectionObserver` while keeping labels and textareas accessible.',
    controls: [
      choice('instanceCount', 'Instance count', '20', ['10', '50', '100']),
    ],
    render(target, { instanceCount }) {
      const doc = target.ownerDocument;
      const count = Number(instanceCount) || 20;
      const grid = doc.createElement('div');
      grid.style.display = 'grid';
      grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(11rem, 1fr))';
      grid.style.gap = 'var(--war-space-xs)';

      const previewCount = Math.min(count, 12);
      const all: WarTextArea[] = [];
      for (let i = 0; i < previewCount; i += 1) {
        const node = textArea(doc, '', [
          ['label', `Item ${i + 1}`],
          ['rows', '2'],
          ['lazy-parts', true],
          ['shared-observers', 'true'],
        ]) as WarTextArea;
        grid.append(node);
        all.push(node);
      }

      const metrics = readout(doc);
      void all[0]?.updateComplete.then(() => {
        const shared = getTextAreaSharedObserverStats(doc);
        metrics.textContent = `rendered=${previewCount} (target=${count}) | sharedResizeObservers=${shared.resizeObserverCount} | observedTargets=${shared.observedResizeTargets} | cachedFormatters=${shared.cachedFormatterCount}`;
      });

      target.append(stack(doc, grid, metrics));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Dashboard cell'],
      ['rows', '2'],
      ['lazy-parts', true],
      ['shared-observers', 'true'],
    ]),
);
