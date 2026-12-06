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
    featureId: 'SLID-A08-F01',
    title: 'Design tokens',
    description:
      'Styles every visual detail of WarSlider (colour, spacing, radius, border, typography, and elevation) using --war-slider-* design tokens and the tokens property.',
    expectedBehavior:
      'Changing any token value restyles the slider live without extra specificity.',
    controls: [
      choice('trackSize', 'Track size', 'default', ['default', '4px', '10px', '14px']),
      choice('thumbSize', 'Thumb size', 'default', ['default', '16px', '24px', '30px']),
      choice('radius', 'Track radius', 'default', ['default', '0px', '4px', '9999px']),
      choice('gap', 'Spacing gap', 'default', ['default', '2px', '8px', '16px']),
    ],
    render(target, { trackSize, thumbSize, radius, gap }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Tokenized slider'],
        ['min', '0'],
        ['max', '100'],
        ['value', '60'],
        ['show-value', true],
        ['tooltip', 'always'],
      ]) as WarSlider;

      const nextTokens: Record<string, string> = {};
      if (trackSize !== 'default') {
        nextTokens['--war-slider-track-size'] = String(trackSize);
      }
      if (thumbSize !== 'default') {
        nextTokens['--war-slider-thumb-size'] = String(thumbSize);
      }
      if (radius !== 'default') {
        nextTokens['--war-slider-track-radius'] = String(radius);
      }
      if (gap !== 'default') {
        nextTokens['--war-slider-gap'] = String(gap);
      }
      el.tokens = nextTokens;

      const out = readout(
        doc,
        Object.keys(nextTokens).length
          ? `Active tokens: ${JSON.stringify(nextTokens)}`
          : 'Using documented default tokens',
      );
      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    `${sliderSource(frame, '', [
      ['label', 'Tokenized slider'],
      ['min', '0'],
      ['max', '100'],
      ['value', '60'],
      ['show-value', true],
    ])}\n/* war-slider { --war-slider-track-size: 10px; --war-slider-track-radius: 4px; } */`,
);
