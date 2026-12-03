import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F08',
    title: 'Responsive position',
    description:
      'responsive is a list of rules by viewport width that can change position, offset, size, extended or hide the FAB. Later matching rules win. Resize the window to cross the breakpoint.',
    expectedBehavior:
      'Above the breakpoint the FAB is extended at the bottom end; at or below it becomes a small centred icon.',
    controls: [
      choice('breakpoint', 'Breakpoint (px)', '700', ['400', '700', '1200']),
    ],
    render(target, values) {
      const rules = [
        {
          maxWidth: Number(values.breakpoint),
          position: 'bottom',
          size: 'sm',
          extended: false,
        },
        { minWidth: Number(values.breakpoint) + 1, extended: true },
      ];
      mountStage(target, [
        ['position', 'bottom-end'],
        ['responsive', JSON.stringify(rules)],
      ]);
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['responsive', '[{"maxWidth":700,"position":"bottom","size":"sm"}]'],
    ]),
);
