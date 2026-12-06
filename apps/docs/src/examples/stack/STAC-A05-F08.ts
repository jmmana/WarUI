import {
  apply,
  check,
  choice,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F08',
    title: 'Touch-safe spacing & 44px coarse-pointer ergonomics',
    description:
      'Applies @media (pointer: coarse) spacing and 44px minimum target sizing for interactive toolbar/roving stacks so touch interactions avoid accidental adjacent taps.',
    expectedBehavior:
      'Interactive items maintain comfortable touch spacing and 44px targets under coarse pointer mode.',
    controls: [
      check('coarse', 'Simulate pointer: coarse', true),
      choice('gap', 'Gap', 'sm', ['sm', 'md', 'lg']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const coarse = values['coarse'] === true;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['wrap', true],
          ['variant', 'toolbar'],
        ],
        0,
      );
      apply(element, values, ['gap']);
      for (const label of ['Save', 'Preview', 'Publish']) {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.textContent = label;
        if (coarse) {
          btn.style.minBlockSize = '44px';
          btn.style.minInlineSize = '44px';
        }
        element.append(btn);
      }
      const info = readout(
        doc,
        `pointer=${coarse ? 'coarse (min target 44px)' : 'fine'} gap=${String(values['gap'])}`,
      );
      target.append(box(doc, 'inline-size:20rem;padding:0.5rem', element, info));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['variant', 'toolbar'],
      ['gap', 'md'],
    ]),
);
