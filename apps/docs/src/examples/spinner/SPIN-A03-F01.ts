import {
  check,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A03-F01',
    title: 'Container overlay',
    description:
      'Covers a card, table or panel with a translucent layer and a centred spinner while its content loads. The layer matches the container bounds and rounded corners, the content does not move, and the covered region is marked `aria-busy`.',
    expectedBehavior:
      'The overlay covers exactly the card and disappears when loading is off.',
    controls: [check('loading', 'Loading', true)],
    render(target, { loading }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['overlay', true],
        ['label', 'Loading orders'],
        ...(loading === true ? ([['loading', true]] as const) : []),
      ]);
      target.append(
        panel(
          doc,
          paragraph(doc, 'Orders'),
          paragraph(doc, 'Order 1042 · shipped'),
          paragraph(doc, 'Order 1043 · packing'),
          spinner,
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(
      frame,
      '',
      [
        ['overlay', true],
        ['loading', true],
        ['label', 'Loading orders'],
      ],
    ),
);
