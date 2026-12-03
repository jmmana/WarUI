import {
  apply,
  choice,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A01-F01',
    title: 'Vertical column and horizontal row direction',
    description:
      'The axis property (the issue calls it direction) sets the primary stacking axis; reverse axes change only the visual order.',
    expectedBehavior:
      'Child items flow along the selected axis immediately; the DOM and Tab order never change.',
    controls: [
      choice('axis', 'Axis', 'column', [
        'column',
        'row',
        'column-reverse',
        'row-reverse',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'md']]);
      apply(element, values, ['axis']);
      target.append(element);
    },
  },
  (frame) => stackSource(frame, '', [['axis', 'column']]),
);
