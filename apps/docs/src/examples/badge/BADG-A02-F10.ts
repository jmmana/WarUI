import {
  anchor,
  badge,
  badgeExample,
  badgeSource,
  number,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A02-F10',
    title: 'Z-index and overlap with neighbours',
    description:
      'A placed badge sits on the --war-z-base layer token, above its host content. The z-index attribute (integer 0 to 1000) overrides it, for example to lift the badge over a neighbour that overlaps the corner. Invalid values are ignored.',
    expectedBehavior:
      'The neighbour covers the badge at low values; raising the slider above 5 brings the badge in front of it.',
    controls: [number('zIndex', 'Z-index', 0, 0, 20)],
    render(target, { zIndex }) {
      const doc = target.ownerDocument;
      const neighbour = anchor(doc, 'square');
      neighbour.style.zIndex = '5';
      neighbour.style.marginInlineStart = 'calc(var(--war-space-md) * -1)';
      neighbour.style.background = 'var(--war-color-primary)';
      target.append(
        row(
          doc,
          anchor(
            doc,
            'square',
            badge(doc, '', [
              ['text', '8'],
              ['variant', 'danger'],
              ['shape', 'circle'],
              ['label', '8 alerts'],
              ['placement', 'top-end'],
              ['z-index', String(zIndex)],
            ]),
          ),
          neighbour,
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '8'],
      ['variant', 'danger'],
      ['shape', 'circle'],
      ['label', '8 alerts'],
      ['placement', 'top-end'],
      ['z-index', '10'],
    ]),
);
