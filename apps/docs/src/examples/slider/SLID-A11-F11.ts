import { createWarSliderFakeClock, type WarSlider } from '@warlockcode/warui';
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
    featureId: 'SLID-A11-F11',
    title: 'Deterministic output and fake time',
    description:
      'Supports injectable fake clocks and fixedLocale so debounced commits, schedules, and formatting produce identical results across every JS engine and timezone.',
    expectedBehavior:
      'Advancing the injected clock triggers debounced events at exact deterministic timestamps.',
    controls: [
      choice('fixedLocale', 'Fixed locale', 'en-US', ['en-US', 'es-ES', 'de-DE']),
    ],
    render(target, { fixedLocale }) {
      const doc = target.ownerDocument;
      const fakeClock = createWarSliderFakeClock(1_700_000_000_000);
      const el = slider(doc, '', [
        ['label', 'Deterministic output'],
        ['min', '0'],
        ['max', '10000'],
        ['value', '1250'],
        ['debounce', '200'],
        ['fixed-locale', String(fixedLocale)],
        ['show-value', true],
      ]) as WarSlider;
      el.clock = fakeClock;

      const out = readout(doc);
      const logPre = preformatted(doc);
      const updateReadout = () => {
        out.textContent = `formatted=${el.getFormattedValue(false)} · clock=${fakeClock.now()}`;
        logPre.textContent = JSON.stringify(el.eventLog.slice(-4), null, 2);
      };

      const stepBtn = actionButton(doc, 'Queue debounced step (+1)', () => {
        el.shadowRoot
          ?.querySelector('[role="slider"]')
          ?.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
          );
        updateReadout();
      });
      const advanceBtn = actionButton(doc, 'Advance clock +200ms', () => {
        fakeClock.advanceBy(200);
        void el.updateComplete.then(updateReadout);
      });

      void el.updateComplete.then(updateReadout);
      target.append(stack(doc, el, row(doc, stepBtn, advanceBtn), out, logPre));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Deterministic output'],
      ['min', '0'],
      ['max', '10000'],
      ['value', '1250'],
      ['debounce', '200'],
      ['fixed-locale', String(frame.fixedLocale)],
      ['show-value', true],
    ]),
);
