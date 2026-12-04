import {
  action,
  apply,
  block,
  check,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A01-F12',
    title: 'Dynamic child insertion, reordering and removal',
    description:
      'Children can be added, removed and reordered at runtime; spacing and dividers follow and child state is kept.',
    expectedBehavior:
      'Order, gaps and dividers update on every change; typed text in an item survives reordering.',
    controls: [check('divider', 'Divider', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'sm']], 2);
      const out = readout(doc);
      const field = doc.createElement('input');
      field.setAttribute('aria-label', 'Keeps its text');
      element.append(field);
      let n = 2;
      const show = () => {
        out.textContent = `items=${element.getItemCount()}`;
      };
      element.addEventListener('war-items-change', show);
      apply(element, values, ['divider']);
      target.append(
        element,
        action(doc, 'Prepend Item', () =>
          element.prepend(block(doc, `Item ${++n}`)),
        ),
        action(doc, 'Append Item', () =>
          element.append(block(doc, `Item ${++n}`)),
        ),
        action(doc, 'Reverse Order', () =>
          element.append(...[...element.children].reverse()),
        ),
        action(doc, 'Remove Item', () => element.lastElementChild?.remove()),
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
