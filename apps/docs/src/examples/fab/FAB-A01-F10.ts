import {
  check,
  choice,
  fab,
  fabExample,
  fabSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A01-F10',
    title: 'Tooltip and label on hover',
    description:
      'An icon-only FAB shows its label as a tooltip after tooltip-delay on hover, immediately on keyboard focus, and on a touch long press. Escape dismisses it.',
    expectedBehavior:
      'Hover or focus the FAB to see the tooltip; choose where it appears with the placement control.',
    controls: [
      choice('placement', 'Placement', 'top', [
        'top',
        'bottom',
        'start',
        'end',
      ]),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['icon', '+'],
        ['label', 'Create'],
        ['tooltip-placement', String(values.placement)],
      ];
      target.append(fab(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    fabSource(frame, '', [
      ['icon', '+'],
      ['label', 'Create'],
      ['tooltip-placement', 'top'],
    ]),
);
