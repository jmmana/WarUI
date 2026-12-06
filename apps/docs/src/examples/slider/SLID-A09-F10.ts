import type { WarSlider } from '@warlockcode/warui';
import {
  check,
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A09-F10',
    title: 'Locale-aware sorting and labels',
    description:
      'Sorts stop and preset labels according to locale collation rules (accents and regional alphabets) and shortens long labels with locale-aware abbreviations.',
    expectedBehavior:
      'Swedish places Å, Ä, Ö after Z while German sorts Ä with A; abbreviate compacts stop labels cleanly.',
    controls: [
      choice('locale', 'Locale', 'sv-SE', ['sv-SE', 'de-DE', 'en-US']),
      check('abbreviate', 'Abbreviate labels', false),
    ],
    render(target, { locale, abbreviate }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Alphabetical stop'],
        ['locale', String(locale)],
        ['collator', true],
        ['abbreviate', Boolean(abbreviate)],
        ['show-value', true],
      ]) as WarSlider;
      el.stops = ['Zebra', 'Ångström', 'Äpple', 'Öl', 'Apple'];
      el.value = 'Äpple';

      const out = readout(doc);
      void el.updateComplete.then(() => {
        const ordered = Array.from(el.shadowRoot?.querySelectorAll('.stop') ?? [])
          .map((s) => s.textContent?.trim())
          .join(' → ');
        out.textContent = `Order (${locale}): ${ordered}`;
      });

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Alphabetical stop'],
      ['locale', 'sv-SE'],
      ['collator', true],
      ['show-value', true],
    ]),
);
