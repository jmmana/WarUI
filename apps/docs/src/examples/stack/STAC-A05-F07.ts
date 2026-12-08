import {
  action,
  apply,
  block,
  check,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F07',
    title: 'Reduced motion',
    description:
      'The stack changes gap and items instantly; there is no layout transition, so reduced motion needs no special path.',
    expectedBehavior:
      'Changing the gap or adding an item updates the layout at once, and the readout shows a 0s transition.',
    controls: [
      choice('gap', 'gap', 'md', ['sm', 'md', 'lg']),
      check('reduced-motion', 'Reduced motion (info)', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 3);
      apply(el, values, ['gap']);
      const out = readout(doc);
      const report = () => {
        out.textContent = `items=${el.getItemCount()} transition=${getComputedStyle(el).transitionDuration || '0s'}`;
      };
      target.append(
        el,
        action(doc, 'Add item', () => {
          el.append(block(doc, `Item ${el.getItemCount() + 1}`));
          report();
        }),
        out,
      );
      report();
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
