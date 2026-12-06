import {
  action,
  block,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A03-F08',
    title: 'No dividers for empty or single-item stacks',
    description:
      'With divider on, a stack with 0 or 1 item renders no divider; n items render n - 1.',
    expectedBehavior:
      'Zero dividers appear for 0 or 1 item; dividers appear between items when 2 or more are present.',
    controls: [],
    render(target, values) {
      void values;
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['divider', true],
          ['gap', 'sm'],
        ],
        3,
      );
      const out = readout(doc);
      const show = () => {
        out.textContent = `items=${element.getItemCount()}`;
      };
      const setCount = (count: number) => {
        element.replaceChildren(
          ...Array.from({ length: count }, (_, i) =>
            block(doc, `Item ${i + 1}`),
          ),
        );
        show();
      };
      target.append(
        element,
        action(doc, '0 Items', () => setCount(0)),
        action(doc, '1 Item', () => setCount(1)),
        action(doc, '3 Items', () => setCount(3)),
        out,
      );
      show();
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['divider', true],
      ['gap', 'sm'],
    ]),
);
