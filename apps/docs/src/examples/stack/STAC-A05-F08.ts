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
    featureId: 'STAC-A05-F08',
    title: 'Touch-friendly spacing',
    description:
      'Interactive items keep a 44px target and a comfortable gap in a coarse-pointer layout.',
    expectedBehavior:
      'Selecting a larger gap keeps the 44px targets apart; the coarse toggle enforces the minimum size.',
    controls: [
      check('pointer-coarse', 'Simulate pointer: coarse', true),
      choice('gap', 'gap', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [['axis', 'row']], 0);
      apply(el, values, ['gap']);
      for (const label of ['Reply', 'Share', 'Save']) {
        const b = action(doc, label, () => {});
        if (values['pointer-coarse'] === true)
          b.style.cssText = 'min-height:44px;min-width:44px';
        el.append(b);
      }
      target.append(el);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['gap', 'md'],
    ]),
);
