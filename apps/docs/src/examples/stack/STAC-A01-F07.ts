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
    featureId: 'STAC-A01-F07',
    title: 'Item count and layout inspection helpers',
    description:
      'getItemCount(), getAxis() (getDirection() in the issue) and getGap() report the resolved layout.',
    expectedBehavior:
      'The readout shows the exact item count, axis and gap right after every change.',
    controls: [
      choice('axis', 'Axis', 'column', [
        'column',
        'row',
        'column-reverse',
        'row-reverse',
      ]),
      choice('gap', 'Gap', 'md', ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [], 3);
      const out = readout(doc);
      const show = () => {
        out.textContent = `items=${element.getItemCount()} axis=${element.getAxis()} gap=${element.getGap()}`;
      };
      apply(element, values, ['axis', 'gap']);
      target.append(
        element,
        action(doc, 'Add Item', () => {
          element.append(block(doc, 'New item'));
          show();
        }),
        action(doc, 'Remove Item', () => {
          element.lastElementChild?.remove();
          show();
        }),
        out,
      );
      void element.updateComplete.then(show);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'column'],
      ['gap', 'md'],
    ]),
);
