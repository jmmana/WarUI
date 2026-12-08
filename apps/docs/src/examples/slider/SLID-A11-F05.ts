import { WarSlider } from '@warlockcode/warui';
import {
  check,
  choice,
  preformatted,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A11-F05',
    title: 'Many instances on one page',
    description:
      'Shares styles, Intl formatters, and ResizeObserver/IntersectionObserver pools across hundreds of sliders while keeping lazyParts accessible.',
    expectedBehavior:
      'Rendering many instances reuses shared observer pools and formatters so per-instance overhead stays minimal.',
    controls: [
      choice('instanceCount', 'Instances', '24', ['12', '24', '60']),
      check('lazyParts', 'Lazy parts', true),
    ],
    render(target, { instanceCount, lazyParts }) {
      const doc = target.ownerDocument;
      const count = Number(instanceCount) || 24;
      const grid = doc.createElement('div');
      grid.style.display = 'grid';
      grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(11rem, 1fr))';
      grid.style.gap = 'var(--war-space-sm)';

      const created: WarSlider[] = [];
      for (let i = 0; i < count; i += 1) {
        const s = slider(doc, '', [
          ['label', `Channel ${i + 1}`],
          ['min', '0'],
          ['max', '100'],
          ['value', String((i * 11) % 100)],
          ['lazy-parts', Boolean(lazyParts)],
          ['shared-observers', true],
        ]) as WarSlider;
        grid.append(s);
        created.push(s);
      }

      const out = readout(doc);
      const statsPre = preformatted(doc);
      void Promise.all(created.map((s) => s.updateComplete)).then(() => {
        const stats = WarSlider.getSharedObserverStats();
        out.textContent = `instances=${count} · ResizeObservers=${stats.resizeObserversCreated} · IntersectionObservers=${stats.intersectionObserversCreated}`;
        statsPre.textContent = JSON.stringify(stats, null, 2);
      });

      target.append(stack(doc, grid, out, statsPre));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Channel 1'],
      ['min', '0'],
      ['max', '100'],
      ['value', '40'],
      ['lazy-parts', Boolean(frame.lazyParts)],
      ['shared-observers', true],
    ]),
);
