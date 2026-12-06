import {
  apply,
  block,
  check,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A06-F06',
    title: 'Surface and border',
    description:
      'surface paints a backdrop and bordered draws a border; both are off by default so the stack stays transparent.',
    expectedBehavior: 'The stack draws a backdrop and border when enabled.',
    controls: [
      check('surface', 'Surface', true),
      check('bordered', 'Bordered', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [], 3);
      apply(element, values, ['surface', 'bordered']);
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) => stackSource(frame, '', []),
);
