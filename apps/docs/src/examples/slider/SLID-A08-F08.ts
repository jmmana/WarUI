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
    featureId: 'SLID-A08-F08',
    title: 'Colour scales and categorical palettes',
    description:
      'Provides built-in sequential, diverging, and colour-blind-safe categorical palettes (okabe-ito, blues, orange-blue, brand) plus custom palette definitions via palette and sliderColorScale().',
    expectedBehavior:
      'Selecting a palette updates fill, marks, and contrast-checked tooltip colours while preserving text labels and numeric cues.',
    controls: [
      choice('palette', 'Palette', 'okabe-ito', [
        'okabe-ito',
        'blues',
        'orange-blue',
        'brand',
      ]),
    ],
    render(target, { palette }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Intensity scale'],
        ['min', '0'],
        ['max', '100'],
        ['value', '60'],
        ['palette', String(palette)],
        ['tooltip', 'always'],
        ['show-value', true],
      ]) as WarSlider;
      el.marks = [
        { value: 0, label: '0%' },
        { value: 25, label: '25%' },
        { value: 50, label: '50%' },
        { value: 75, label: '75%' },
        { value: 100, label: '100%' },
      ];

      const out = readout(doc);
      void el.updateComplete.then(async () => {
        const { sliderPalettes } = await import('@warlockcode/warui');
        const info = sliderPalettes[String(palette) as keyof typeof sliderPalettes];
        out.textContent = info
          ? `Palette: ${String(palette)} (${info.kind}, colour-blind safe: ${info.colorBlindSafe ? 'yes' : 'no'})`
          : `Palette: ${String(palette)}`;
      });

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Intensity scale'],
      ['min', '0'],
      ['max', '100'],
      ['value', '60'],
      ['palette', 'okabe-ito'],
      ['tooltip', 'always'],
      ['show-value', true],
    ]),
);
