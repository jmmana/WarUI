import {
  action,
  block,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A09-F11',
    title: 'Rapid mutation stress test',
    description:
      'Fifty fast attribute and child changes leave the stack consistent.',
    expectedBehavior:
      'After 50 rapid updates the item count matches the expected number and no error is thrown.',
    controls: [choice('gap', 'gap', 'md', ['sm', 'md', 'lg'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 3);
      const out = readout(doc, 'Idle');
      target.append(
        el,
        action(doc, 'Run 50 Rapid Updates', () => {
          let expected = el.getItemCount();
          let errors = 0;
          const gaps = ['sm', 'md', 'lg'];
          for (let i = 0; i < 50; i++) {
            try {
              el.setAttribute('gap', gaps[i % 3] as string);
              if (i % 2 === 0) {
                el.append(block(doc, `Extra ${i}`));
                expected += 1;
              } else if (expected > 1) {
                el.lastElementChild?.remove();
                expected -= 1;
              }
            } catch {
              errors += 1;
            }
          }
          void el.updateComplete.then(() => {
            out.textContent = `Items ${el.getItemCount()} (expected ${expected}); errors ${errors}; invariant ${el.getItemCount() === expected ? 'OK' : 'BROKEN'}`;
          });
        }),
        out,
      );
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
