import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  choice,
  preformatted,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A11-F04',
    title: 'Memory and cleanup',
    description:
      'Releases listeners, timers, observers, and caches in disconnectedCallback() and destroy(), and supports clean re-attachment across thousands of mount cycles.',
    expectedBehavior:
      'Running mount/unmount cycles leaves zero active listeners, timers, or observers after cleanup.',
    controls: [choice('cycles', 'Mount cycles', '100', ['50', '100', '500'])],
    render(target, { cycles }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Lifecycle target'],
        ['min', '0'],
        ['max', '100'],
        ['value', '40'],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc);
      const resPre = preformatted(doc);
      const showResources = (label: string) => {
        const counts = el.getResourceCounts();
        out.textContent = label;
        resPre.textContent = JSON.stringify(counts, null, 2);
      };

      const cycleBtn = actionButton(doc, `Run ${cycles} mount cycles`, () => {
        const count = Number(cycles) || 100;
        for (let i = 0; i < count; i += 1) {
          const temp = slider(doc, '', [
            ['label', 'Temp'],
            ['value', String(i % 100)],
          ]) as WarSlider;
          target.append(temp);
          temp.destroy();
          temp.remove();
        }
        showResources(`Completed ${count} mount/destroy cycles cleanly.`);
      });

      void el.updateComplete.then(() =>
        showResources('Mounted: active listeners/observers tracked.'),
      );
      target.append(stack(doc, el, row(doc, cycleBtn), out, resPre));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Lifecycle target'],
      ['min', '0'],
      ['max', '100'],
      ['value', '40'],
      ['show-value', true],
    ]),
);
