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
    featureId: 'STAC-A05-F02',
    title: 'Logical DOM and Tab order',
    description:
      'Tab follows the DOM order, which matches the visual order; focusFirst and focusLast jump to the ends.',
    expectedBehavior:
      'Tab progresses across the buttons and the two helpers focus the first and last one.',
    controls: [choice('axis', 'Axis', 'row', ['row', 'column'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 0);
      apply(el, values, ['axis']);
      const out = readout(doc, 'Focus order: -');
      for (const label of ['One', 'Two', 'Three', 'Four']) {
        const b = action(doc, label, () => {});
        b.addEventListener('focus', () => {
          out.textContent = `Focused: ${label}`;
        });
        el.append(b);
      }
      target.append(
        el,
        action(doc, 'Focus First', () => el.focusFirst()),
        action(doc, 'Focus Last', () => el.focusLast()),
        out,
      );
    },
  },
  (frame) => stackSource(frame, '', [['axis', 'row']]),
);
