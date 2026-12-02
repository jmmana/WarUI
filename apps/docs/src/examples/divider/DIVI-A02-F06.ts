import {
  check,
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A02-F06',
    title: 'Vertical labels',
    description: 'Rotate labels along a vertical divider.',
    expectedBehavior: 'The label reads along the line.',
    controls: [
      choice('labelOrientation', 'Label orientation', 'rotated', [
        'upright',
        'rotated',
      ]),
    ],
    render(target, { labelOrientation }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['orientation', 'vertical'],
        ['label', 'Side'],
        ['label-orientation', String(labelOrientation)],
      ]);
      target.append(
        stage(doc, 'row', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['orientation', 'vertical'],
      ['label', 'Side'],
      ['label-orientation', 'rotated'],
    ]),
);
