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
    featureId: 'BADG-A02-F07',
    title: 'Custom anchor offsets',
    description:
      'offset-x and offset-y shift a placed badge inward from its anchor corner by pixels (a number or px) or by a percentage of the host. Negative values move it outward. Values are limited to ±1000px and ±200%; anything else is ignored.',
    expectedBehavior:
      'Changing the sliders moves the badge in steps of one pixel; invalid values leave it at the corner.',
    controls: [
      number('offsetX', 'Offset X (px)', 0, -20, 20),
      number('offsetY', 'Offset Y (px)', 0, -20, 20),
    ],
    render(target, { offsetX, offsetY }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          anchor(
            doc,
            'square',
            badge(doc, '', [
              ['text', '7'],
              ['variant', 'info'],
              ['shape', 'circle'],
              ['label', '7 updates'],
              ['placement', 'top-end'],
              ['offset-x', String(offsetX)],
              ['offset-y', String(offsetY)],
            ]),
          ),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '7'],
      ['variant', 'info'],
      ['shape', 'circle'],
      ['label', '7 updates'],
      ['placement', 'top-end'],
      ['offset-x', '4'],
      ['offset-y', '25%'],
    ]),
);
