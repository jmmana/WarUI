import {
  check,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A02-F09',
    title: 'End alignment and RTL mirroring',
    description:
      'justify end and align end move items to the end edges; they mirror in dir rtl.',
    expectedBehavior:
      'Items align to the end edge and mirror in RTL, keeping the gap between them.',
    controls: [
      check('justify-end', 'justify end', true),
      check('align-end', 'align end', true),
      check('rtl', 'RTL'),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'sm'],
        ],
        2,
        ['Cancel', 'Save'],
      );
      element.style.blockSize = '100%';
      if (values['justify-end']) element.setAttribute('justify', 'end');
      if (values['align-end']) element.setAttribute('align', 'end');
      const holder = box(
        doc,
        'inline-size:20rem;block-size:8rem;padding:0.5rem',
        element,
      );
      holder.setAttribute('dir', values['rtl'] ? 'rtl' : 'ltr');
      target.append(holder);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['justify', 'end'],
      ['align', 'end'],
      ['gap', 'sm'],
    ]),
);
