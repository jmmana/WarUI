import {
  action,
  apply,
  check,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F04',
    title: 'Visible focus rings',
    description:
      'Keyboard focus shows a focus-visible outline on the items and none on pointer clicks.',
    expectedBehavior:
      'Tab shows an outline on each button; clicking with the pointer does not.',
    controls: [check('bordered', 'bordered', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 0);
      apply(el, values, ['bordered']);
      for (const label of ['First', 'Second', 'Third'])
        el.append(action(doc, label, () => {}));
      target.append(el);
    },
  },
  (frame) => stackSource(frame, '', [['bordered', true]]),
);
