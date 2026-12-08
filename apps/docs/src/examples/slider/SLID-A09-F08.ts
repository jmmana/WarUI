import type { WarSlider, WarSliderLocaleChangeDetail } from '@warlockcode/warui';
import {
  choice,
  logEvents,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A09-F08',
    title: 'Locale switching at run time',
    description:
      'Switches language, direction, and number/currency formatting at runtime while keeping slider state and focus, emitting war-slider-locale-change.',
    expectedBehavior:
      'Changing locale updates direction and formatting immediately without losing the current value.',
    controls: [
      choice('locale', 'Locale', 'en-US', ['en-US', 'de-DE', 'ar-SA', 'ja-JP']),
    ],
    render(target, { locale }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Budget'],
        ['min', '0'],
        ['max', '5000'],
        ['value', '1250'],
        ['currency', 'USD'],
        ['locale', String(locale)],
        ['show-value', true],
        ['end-labels', true],
      ]) as WarSlider;

      const box = stack(doc, el);
      const log = logEvents(box, el, ['war-slider-locale-change']);
      el.addEventListener('war-slider-locale-change', (e) => {
        const d = (e as CustomEvent<WarSliderLocaleChangeDetail>).detail;
        log.textContent = `war-slider-locale-change: ${d.previousLocale} → ${d.locale} (${d.direction})`;
      });

      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Budget'],
      ['min', '0'],
      ['max', '5000'],
      ['value', '1250'],
      ['currency', 'USD'],
      ['locale', 'en-US'],
      ['show-value', true],
    ]),
);
