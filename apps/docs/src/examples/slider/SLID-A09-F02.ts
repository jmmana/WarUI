import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A09-F02',
    title: 'Translatable strings',
    description:
      'Makes built-in labels, empty messages, tooltips, and announcements replaceable via a message catalog with placeholders, plurals, and per-instance overrides.',
    expectedBehavior:
      'Selecting a language updates built-in messages, empty text, and spoken labels.',
    controls: [
      choice('language', 'Language', 'es', ['en', 'es', 'fr', 'de', 'custom']),
    ],
    render(target, { language }) {
      const doc = target.ownerDocument;
      const lang = String(language);
      const el = slider(doc, '', [
        ['label', 'Threshold'],
        ['value', ''],
        ['reset-button', true],
        ['locale', lang === 'custom' ? 'en' : lang],
      ]) as WarSlider;

      if (lang === 'custom') {
        el.setMessages({
          sliderEmpty: 'No target selected yet',
          sliderResetButton: 'Restore default',
        });
      }

      const out = readout(doc);
      void el.updateComplete.then(() => {
        const emptyMsg =
          el.shadowRoot?.querySelector('[part="empty"]')?.textContent?.trim() ??
          '';
        out.textContent = `locale="${el.resolvedLocale}" · empty="${emptyMsg}"`;
      });

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Threshold'],
      ['value', ''],
      ['locale', 'es'],
      ['reset-button', true],
    ]),
);
