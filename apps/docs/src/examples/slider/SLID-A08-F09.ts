import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

const FONT_OPTIONS: Record<string, string> = {
  system: 'system-ui, sans-serif',
  serif: 'Georgia, serif',
  mono: 'ui-monospace, monospace',
};

export default sliderExample(
  {
    featureId: 'SLID-A08-F09',
    title: 'Typography and number styling',
    description:
      'Controls font families, weights, tabular numeric figures, and proportional fontScale tokens so labels and values scale cleanly without overlapping the track.',
    expectedBehavior:
      'Changing font family or scale updates text tokens and keeps labels readable without overlap.',
    controls: [
      choice('font', 'Font family', 'system', ['system', 'serif', 'mono']),
      choice('scale', 'Font scale', '1', ['0.85', '1', '1.25', '1.5']),
    ],
    render(target, { font, scale }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Sampling rate with a longer descriptive label'],
        ['min', '0'],
        ['max', '100'],
        ['value', '48'],
        ['font-scale', String(scale)],
        ['show-value', true],
        ['ticks', '25'],
        ['end-labels', true],
      ]) as WarSlider;
      el.tokens = {
        '--war-slider-font-family':
          FONT_OPTIONS[String(font)] ?? 'system-ui, sans-serif',
      };
      const out = readout(
        doc,
        `font=${String(font)}, fontScale=${String(scale)}, tabular-nums active`,
      );
      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    `${sliderSource(frame, '', [
      ['label', 'Sampling rate'],
      ['min', '0'],
      ['max', '100'],
      ['value', '48'],
      ['font-scale', '1.25'],
      ['show-value', true],
    ])}\n/* war-slider { --war-slider-font-family: Georgia, serif; } */`,
);
