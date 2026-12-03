import {
  badge,
  badgeExample,
  badgeSource,
  field,
  host,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F11',
    title: 'Unit and suffix',
    description:
      'A unit such as % or k is added beside the count. Pass the already translated unit; it follows the text direction.',
    expectedBehavior:
      'The suffix appears after the count and is part of the accessible name; it is ignored for text badges and hidden counts; long units are shortened to 8 characters.',
    controls: [field('suffix', 'Suffix', '%')],
    render(target, { suffix }) {
      const doc = target.ownerDocument;
      target.append(
        host(
          doc,
          badge(doc, '', [
            ['count', '85'],
            ['suffix', String(suffix)],
            ['label', 'disk used'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['count', '85'],
      ['suffix', '%'],
    ]),
);
