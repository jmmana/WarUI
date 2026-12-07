import {
  action,
  apply,
  check,
  choice,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F03',
    title: 'Arrow-key roving focus',
    description:
      'With roving-focus the arrow keys, Home and End move focus between the items.',
    expectedBehavior:
      'Arrow keys move focus when roving-focus is on and do nothing special when it is off.',
    controls: [
      check('roving-focus', 'roving-focus', true),
      choice('axis', 'Axis', 'row', ['row', 'column']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 0);
      apply(el, values, ['roving-focus', 'axis']);
      for (const label of ['Bold', 'Italic', 'Underline', 'Link'])
        el.append(action(doc, label, () => {}));
      target.append(el);
    },
  },
  (frame) => stackSource(frame, '', [['roving-focus', true]]),
);
