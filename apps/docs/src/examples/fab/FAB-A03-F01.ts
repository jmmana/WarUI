import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F01',
    title: 'Corner and edge placement',
    description:
      'position places the FAB in a corner or at an edge, and offset sets the distance from the edges in pixels. start and end follow the writing direction and device safe areas are respected.',
    expectedBehavior:
      'The FAB jumps to the chosen corner or edge and moves away from it by the chosen offset; an invalid position leaves it in the page flow.',
    controls: [
      choice('position', 'Position', 'bottom-end', [
        'top-start',
        'top',
        'top-end',
        'start',
        'end',
        'bottom-start',
        'bottom',
        'bottom-end',
      ]),
      choice('offset', 'Offset', '16', ['16', '32', '8 48']),
    ],
    render(target, values) {
      mountStage(target, [
        ['position', String(values.position)],
        ['offset', String(values.offset)],
      ]);
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['offset', '16'],
    ]),
);
