import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F05',
    title: 'Bidirectional text',
    description:
      'Messages, details and step labels are isolated with bdi so mixed-direction text never reorders, and max-label truncates in the middle while title keeps the full text.',
    expectedBehavior:
      'Long mixed labels stay in order and shorten in the middle.',
    controls: [
      {
        name: 'max-label',
        label: 'Max label length',
        type: 'number',
        default: 10,
        min: 4,
        max: 30,
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving \u05E9\u05DC\u05D5\u05DD 123 files'],
        ['steps', 'Upload everything now,Save'],
        ['max-label', String(v['max-label'])],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['steps', 'Upload everything now,Save'],
      ['max-label', '10'],
    ]),
);
