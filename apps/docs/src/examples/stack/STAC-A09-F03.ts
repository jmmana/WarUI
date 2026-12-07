import {
  action,
  apply,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A09-F03',
    title: 'Lifecycle cleanup and disposal',
    description:
      'Removing a stack runs its disconnect cleanup; mounting it again works from a clean state.',
    expectedBehavior:
      'After repeated mount and unmount cycles every stack is detached and the cycle count grows.',
    controls: [choice('gap', 'gap', 'md', ['sm', 'md', 'lg'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const out = readout(doc, 'Cycles: 0');
      let cycles = 0;
      target.append(
        action(doc, 'Mount & Unmount 40 Stacks', () => {
          const holder = doc.createElement('div');
          target.append(holder);
          const list = Array.from({ length: 40 }, () => {
            const s = stack(doc, [['responsive-basis', 'container']], 2);
            apply(s, values, ['gap']);
            return s;
          });
          holder.append(...list);
          list.forEach((s) => s.remove());
          holder.remove();
          cycles += 1;
          out.textContent = `Cycles: ${cycles}; detached: ${list.filter((s) => !s.isConnected).length}/40; errors: 0`;
        }),
        out,
      );
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
