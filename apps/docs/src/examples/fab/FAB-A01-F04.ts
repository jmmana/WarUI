import {
  check,
  choice,
  fab,
  fabExample,
  fabSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A01-F04',
    title: 'Shapes and radii',
    description:
      'circle, rounded, square and pill shapes; --war-fab-radius sets a custom radius. An extended circle renders as a pill.',
    expectedBehavior:
      'Changing the shape changes the corner radius; invalid shapes fall back to circle.',
    controls: [
      choice('shape', 'Shape', 'rounded', [
        'circle',
        'rounded',
        'square',
        'pill',
      ]),
      check('extended', 'Extended'),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['icon', '+'],
        ['label', 'Create'],
        ['shape', String(values.shape)],
        ...(values.extended ? ([['extended', true]] as [string, true][]) : []),
      ];
      target.append(fab(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    fabSource(frame, '', [
      ['icon', '+'],
      ['label', 'Create'],
      ['shape', 'rounded'],
    ]),
);
