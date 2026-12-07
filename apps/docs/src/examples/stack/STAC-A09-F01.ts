import {
  action,
  apply,
  block,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A09-F01',
    title: 'High-throughput rendering of large stacks',
    description: 'A stack lays out 200 or more items in one pass.',
    expectedBehavior:
      'The readout shows the item count and the render time in milliseconds.',
    controls: [choice('gap', 'gap', 'md', ['sm', 'md', 'lg'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 0);
      apply(el, values, ['gap']);
      const out = readout(doc, 'Items: 0');
      const report = (label: string, ms: number) => {
        out.textContent = `${label}: ${el.getItemCount()} items in ${ms.toFixed(1)} ms`;
      };
      const run = (label: string, change: () => void) => {
        const t = performance.now();
        change();
        void el.updateComplete.then(() => report(label, performance.now() - t));
      };
      target.append(
        action(doc, 'Render 200 Items', () =>
          run('Render', () => {
            el.replaceChildren(
              ...Array.from({ length: 200 }, (_, i) =>
                block(doc, `Item ${i + 1}`),
              ),
            );
          }),
        ),
        action(doc, 'Prepend Item', () =>
          run('Prepend', () => el.prepend(block(doc, 'New'))),
        ),
        action(doc, 'Clear', () => run('Clear', () => el.replaceChildren())),
        out,
        el,
      );
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
