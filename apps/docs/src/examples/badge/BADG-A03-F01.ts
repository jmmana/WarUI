import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

const variants = ['primary', 'success', 'warning', 'danger', 'info', 'neutral'];

export default badgeExample(
  {
    featureId: 'BADG-A03-F01',
    title: 'Colour variants',
    description:
      'The variant attribute picks a semantic colour from design tokens, so contrast holds in light, dark, forced-colour and print output. The text always says what the colour means. Unknown values fall back to neutral.',
    expectedBehavior:
      'Choosing a variant recolours the badge; an unknown variant shows the neutral badge.',
    controls: [choice('variant', 'Variant', 'success', [...variants, 'unknown'])],
    render(target, { variant }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, '', [
            ['text', String(variant)],
            ['variant', String(variant)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'success'],
      ['variant', 'success'],
    ]),
);
