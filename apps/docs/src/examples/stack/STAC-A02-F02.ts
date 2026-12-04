import {
  apply,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A02-F02',
    title: 'Main-axis justification',
    description:
      'justify distributes items along the main axis: start (default), center, end, between, around or evenly.',
    expectedBehavior:
      'Items distribute along the main axis according to the selected justify mode.',
    controls: [
      choice('justify', 'Justify', 'start', [
        'start',
        'center',
        'end',
        'between',
        'around',
        'evenly',
      ]),
      choice('axis', 'Axis', 'row', ['row', 'column']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'sm']], 3);
      element.style.blockSize = '100%';
      apply(element, values, ['justify', 'axis']);
      target.append(
        box(doc, 'inline-size:26rem;block-size:12rem;padding:0.5rem', element),
      );
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['justify', 'between'],
    ]),
);
