import {
  attrs,
  card,
  check,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A01-F01',
    title: 'Circular ring spinner',
    description:
      'A rotating arc on a faint track, the classic loading indicator. The arc can also grow and shrink while it turns.',
    expectedBehavior:
      'The arc turns continuously at a steady rate and pauses in place, without jitter, when spinning is switched off.',
    controls: [
      num('arcLength', 'Arc length (degrees)', 90, 0, 360),
      check('spinning', 'Spinning', true),
      check('breathe', 'Grow and shrink'),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const list = attrs(values, { arcLength: 'arc-length', breathe: 'breathe' });
      if (values.spinning !== true) list.push(['spinning', 'false']);
      target.append(card(doc, spinner(doc, [['label', 'Loading data'], ...list])));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['type', 'ring'],
      ['arc-length', '90'],
      ['label', 'Loading data'],
    ]),
);
