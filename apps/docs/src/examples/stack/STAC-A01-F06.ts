import {
  apply,
  choice,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A01-F06',
    title: 'Uniform sizing for stacked children',
    description: 'equalize gives children equal width, height or both.',
    expectedBehavior: 'Children equalize according to the selected mode.',
    controls: [
      choice('equalize', 'Equalize', 'width', [
        'none',
        'width',
        'height',
        'both',
      ]),
      choice('axis', 'Axis', 'row', ['row', 'column']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'sm']], 3, [
        'Save',
        'Export as CSV',
        'Cancel',
      ]);
      apply(element, values, ['equalize', 'axis']);
      target.append(element);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['equalize', 'width'],
    ]),
);
