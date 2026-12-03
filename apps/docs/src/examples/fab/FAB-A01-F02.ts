import {
  check,
  choice,
  fab,
  fabExample,
  fabSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A01-F02',
    title: 'Extended FAB with label',
    description:
      'An extended FAB shows the icon and the label in a pill. Collapsing hides the label visually while the accessible name stays.',
    expectedBehavior:
      'Toggling extended expands or collapses the label; long labels are clipped with an ellipsis.',
    controls: [check('extended', 'Extended', true)],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['icon', '+'],
        ['label', 'Create new document'],
        ...(values.extended ? ([['extended', true]] as [string, true][]) : []),
      ];
      target.append(fab(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    fabSource(frame, '', [
      ['icon', '+'],
      ['label', 'Create new document'],
      ['extended', true],
    ]),
);
