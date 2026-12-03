import {
  badge,
  badgeExample,
  badgeSource,
  field,
  host,
  range,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F09',
    title: 'Max digits and truncation',
    description:
      'max-chars limits the width of the badge with an ellipsis; the tooltip shows the full value.',
    expectedBehavior:
      'Lowering max-chars shortens the text with an ellipsis; hovering shows the full text; wide glyphs and emoji are never split.',
    controls: [
      range('maxChars', 'Max characters', 6, 1, 32),
      field('text', 'Text', 'Release candidate'),
    ],
    render(target, { maxChars, text }) {
      const doc = target.ownerDocument;
      target.append(
        host(
          doc,
          badge(doc, '', [
            ['text', String(text)],
            ['max-chars', String(maxChars)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'Release candidate'],
      ['max-chars', '6'],
    ]),
);
