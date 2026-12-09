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
    featureId: 'SLID-A09-F11',
    title: 'Pseudo-locale and layout testing',
    description:
      'Expands visible strings, optionally mirrors layout, and marks untranslated text without altering screen-reader announcements so clipping issues surface early.',
    expectedBehavior:
      'Enabling pseudo-locale expands labels and marks untranslated strings while aria-label stays clean.',
    controls: [
      choice('pseudoMode', 'Pseudo mode', 'expand', [
        'off',
        'expand',
        'rtl',
        'accent',
      ]),
    ],
    render(target, { pseudoMode }) {
      const doc = target.ownerDocument;
      const mode = String(pseudoMode);
      const el = slider(doc, '', [
        ['label', 'Audio gain'],
        ['min', '0'],
        ['max', '100'],
        ['value', '55'],
        ['show-value', true],
        ['end-labels', true],
      ]) as WarSlider;
      el.pseudoLocale =
        mode === 'off' ? false : (mode as 'expand' | 'rtl' | 'accent');

      const out = readout(doc);
      void el.updateComplete.then(() => {
        const thumbAria =
          el.shadowRoot?.querySelector('.thumb')?.getAttribute('aria-label') ??
          '';
        out.textContent = `Visual dir="${el.resolvedDirection}" · Clean aria-label="${thumbAria}"`;
      });

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Audio gain'],
      ['min', '0'],
      ['max', '100'],
      ['value', '55'],
      ['pseudo-locale', 'expand'],
      ['show-value', true],
    ]),
);
