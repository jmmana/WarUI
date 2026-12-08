import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

const PLURAL_TEMPLATES: Record<string, string> = {
  pl: '{count, plural, =0 {Brak elementów} one {# element} few {# elementy} many {# elementów} other {# elementu}}',
  en: '{count, plural, =0 {No items} one {# item} other {# items}}',
  es: '{count, plural, =0 {Sin elementos} one {# elemento} other {# elementos}}',
};

export default sliderExample(
  {
    featureId: 'SLID-A09-F07',
    title: 'Plural-aware messages',
    description:
      'Formats message templates with locale plural categories (zero, one, two, few, many, other) and validates templates for both visual and spoken output.',
    expectedBehavior:
      'Adjusting the count or language selects the grammatically correct plural form.',
    controls: [
      choice('count', 'Count', '5', ['0', '1', '2', '5', '22']),
      choice('language', 'Language', 'pl', ['pl', 'en', 'es']),
    ],
    render(target, { count, language }) {
      const doc = target.ownerDocument;
      const lang = String(language);
      const el = slider(doc, '', [
        ['label', 'Items'],
        ['min', '0'],
        ['max', '30'],
        ['value', String(count)],
        ['locale', lang],
        ['show-value', true],
        ['tooltip', 'always'],
      ]) as WarSlider;
      el.messageFormat = PLURAL_TEMPLATES[lang] ?? PLURAL_TEMPLATES.en!;

      const out = readout(doc);
      const refresh = () => {
        out.textContent = `Message: ${el.getFormattedValue()} · aria-valuetext: ${el.getFormattedValue(true)}`;
      };
      el.addEventListener('war-slider-input', refresh);
      void el.updateComplete.then(refresh);

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Items'],
      ['min', '0'],
      ['max', '30'],
      ['value', '5'],
      ['locale', 'pl'],
      ['show-value', true],
    ]),
);
