import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A04-F05',
    title: 'Variants: filled, outlined, minimal',
    description:
      'Offers filled, outlined, and minimal visual variants for dense or light interfaces, switching live without changing behaviour.',
    expectedBehavior:
      'Selecting a variant updates the rail and thumb appearance immediately while keeping interaction unchanged.',
    controls: [
      choice('variant', 'Variant', 'filled', ['filled', 'outlined', 'minimal']),
    ],
    render(target, { variant }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Opacity'],
        ['min', '0'],
        ['max', '100'],
        ['value', '70'],
        ['variant', String(variant)],
        ['show-value', true],
        ['unit', '%'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Opacity'],
      ['min', '0'],
      ['max', '100'],
      ['value', '70'],
      ['variant', 'minimal'],
      ['show-value', true],
    ]),
);
