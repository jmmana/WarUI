import type { WarSlider, WarSliderHydrateDetail } from '@warlockcode/warui';
import {
  extractSliderSsrState,
  renderSliderSsrMarkup,
} from '@warlockcode/warui';
import {
  actionButton,
  choice,
  readout,
  row,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A06-F11',
    title: 'Server rendering and hydration',
    description:
      'Generates browser-free static SSR markup and hydrates on the client without value jumps while preserving bounds and accessibility attributes.',
    expectedBehavior:
      'Clicking Simulate reload renders fresh SSR HTML and hydrates it cleanly into an interactive WarSlider keeping the server value.',
    controls: [
      choice('initialValue', 'Server value', '72', ['25', '50', '72']),
    ],
    render(target, { initialValue }) {
      const doc = target.ownerDocument;
      const host = doc.createElement('div');
      const out = readout(doc);

      const mountSsr = () => {
        const markup = renderSliderSsrMarkup({
          name: 'brightness',
          label: 'SSR brightness',
          value: Number(initialValue),
          min: 10,
          max: 90,
          step: 2,
          unit: '%',
        });
        host.innerHTML = markup;
        const el = host.querySelector('war-slider') as WarSlider | null;
        if (!el) return;
        const extracted = extractSliderSsrState(el);
        el.addEventListener('war-slider-hydrate', (event) => {
          const detail = (event as CustomEvent<WarSliderHydrateDetail>).detail;
          out.textContent = `Hydrated value=${detail.rawValue}% (bounds=${detail.min}..${detail.max}, matched=${detail.matched}, extracted=${JSON.stringify(extracted)})`;
        });
      };

      const reloadBtn = actionButton(doc, 'Simulate reload', mountSsr);
      mountSsr();

      target.append(stack(doc, host, row(doc, reloadBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'SSR brightness'],
      ['min', '10'],
      ['max', '90'],
      ['step', '2'],
      ['value', '72'],
      ['unit', '%'],
      ['ssr', true],
    ]),
);
