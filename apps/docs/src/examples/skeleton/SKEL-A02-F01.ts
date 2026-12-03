import {
  choice,
  num,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A02-F01',
    title: 'Text lines',
    description:
      'variant="text" renders lines placeholders with a shorter last line.',
    expectedBehavior:
      'The chosen number of lines renders and the last line matches lastLineWidth.',
    controls: [
      num('lines', 'lines', 4, 1, 6),
      choice('lastLineWidth', 'lastLineWidth', '65%', [
        '30%',
        '50%',
        '65%',
        '100%',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        stack(
          doc,
          skeleton(doc, [
            ['loading', true],
            ['variant', 'text'],
            ['lines', String(values.lines)],
            ['last-line-width', String(values.lastLineWidth)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'text'],
      ['lines', '4'],
      ['last-line-width', '65%'],
    ]),
);
