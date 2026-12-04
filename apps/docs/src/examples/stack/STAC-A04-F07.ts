import {
  block,
  check,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A04-F07',
    title: 'Narrow viewport zero-horizontal-overflow guarantee',
    description:
      'Inside a 320px container a wrapped stack with max-width 100% keeps long words and chips contained.',
    expectedBehavior:
      'Content stays within 320px with zero horizontal overflow.',
    controls: [check('wrap', 'Wrap', true), check('divider', 'Divider', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'sm'],
          ['max-width', '100%'],
          ['wrap', values['wrap'] === true],
          ['divider', values['divider'] === true],
        ],
        0,
      );
      for (const label of [
        'Filter',
        'Multi word label that needs room',
        'Supercalifragilisticexpialidocious_unbroken_token_value',
        'Apply',
      ])
        element.append(block(doc, label));
      const out = readout(doc);
      const viewport = box(doc, 'inline-size:320px;padding:0.5rem', element);
      target.append(viewport, out);
      void element.updateComplete.then(() => {
        const overflow = Math.max(
          0,
          viewport.scrollWidth - viewport.clientWidth,
        );
        out.textContent = `Overflow check: ${overflow}px overflow`;
      });
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['wrap', true],
      ['max-width', '100%'],
    ]),
);
