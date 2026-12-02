import {
  check,
  choice,
  fab,
  fabExample,
  fabSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A01-F07',
    title: 'Loading state',
    description:
      'loading replaces the icon with a spinner, sets aria-busy and blocks repeat clicks while the size stays stable.',
    expectedBehavior:
      'Click the FAB: it shows the spinner and ignores further clicks until loading ends.',
    controls: [check('loading', 'Loading')],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['icon', '+'],
        ['label', 'Save'],
        ...(values.loading ? ([['loading', true]] as [string, true][]) : []),
      ];
      target.append(fab(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    fabSource(frame, '', [
      ['icon', '+'],
      ['label', 'Save'],
      ['loading', true],
    ]),
);
