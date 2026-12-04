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
    featureId: 'STAC-A03-F04',
    title: 'Dividers follow added, removed and hidden items',
    description:
      'Dividers are recomputed whenever items are inserted, removed, reordered or hidden.',
    expectedBehavior:
      'Dividers appear strictly between active items with no leading or trailing divider.',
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
      let n = 3;
      const show = () => {
        out.textContent = `items=${element.getItemCount()}`;
      };
      element.addEventListener('war-items-change', show);
      target.append(
        element,
        action(doc, 'Add Item', () =>
          element.append(block(doc, `Item ${++n}`)),
        ),
        action(doc, 'Remove First', () => element.firstElementChild?.remove()),
        action(doc, 'Remove Last', () => element.lastElementChild?.remove()),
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
