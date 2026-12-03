import {
  apply,
  check,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A02-F03',
    title: 'Centered stack shorthand',
    description:
      'center centers the items on both axes and restores align and justify when it is turned off.',
    expectedBehavior:
      'Items center on both axes when center is on and return to the standard alignment when off.',
    controls: [check('center', 'Center', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['gap', 'sm'],
          ['align', 'start'],
        ],
        3,
        ['Icon', 'No results', 'Clear filters'],
      );
      element.style.blockSize = '100%';
      apply(element, values, ['center']);
      target.append(
        box(doc, 'inline-size:20rem;block-size:12rem;padding:0.5rem', element),
      );
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['center', true],
      ['gap', 'sm'],
    ]),
);
