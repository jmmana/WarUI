import { renderSliderSsrMarkup, type WarSlider } from '@warlockcode/warui';
import {
  choice,
  preformatted,
  readout,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A10-F07',
    title: 'Server-side rendering and hydration',
    description:
      'Renders an accessible static HTML view on the server for every locale and time zone, then hydrates on the client with zero value jump or mismatch.',
    expectedBehavior:
      'Server fallback markup matches the hydrated client slider across locales.',
    controls: [
      choice('locale', 'Locale', 'en-US', ['en-US', 'de-DE', 'es-ES', 'ar-EG']),
    ],
    render(target, { locale }) {
      const doc = target.ownerDocument;
      const loc = String(locale);
      const html = renderSliderSsrMarkup({
        label: 'Budget',
        value: 42.5,
        min: 0,
        max: 100,
        step: 0.5,
        locale: loc,
        currency: 'EUR',
      });

      const hostWrap = doc.createElement('div');
      hostWrap.innerHTML = html;
      const el = hostWrap.querySelector('war-slider') as WarSlider;
      el.showValue = true;
      el.currency = 'EUR';

      const out = readout(doc);
      el.addEventListener('war-slider-hydrate', (e) => {
        const detail = (
          e as CustomEvent<{ matched: boolean; rawValue: number }>
        ).detail;
        out.textContent = `locale="${loc}" · matched=${detail.matched} · hydrated=${el.hasAttribute('data-hydrated')} · value=${el.getFormattedValue()}`;
      });
      void el.updateComplete.then(() => {
        if (!out.textContent) {
          const matched = el.hydrate(true);
          out.textContent = `locale="${loc}" · matched=${matched} · hydrated=${el.hasAttribute('data-hydrated')} · value=${el.getFormattedValue()}`;
        }
      });

      target.append(stack(doc, el, preformatted(doc, html), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['ssr', true],
      ['label', 'Budget'],
      ['min', '0'],
      ['max', '100'],
      ['value', '42.5'],
      ['locale', 'de-DE'],
      ['currency', 'EUR'],
    ]),
);
