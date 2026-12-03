import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F09',
    title: 'Draggable FAB',
    description:
      'movable lets users drag the FAB; it snaps to an edge or corner (snap) and can remember the place (persist-key). Alt with the arrow keys moves it from the keyboard, Shift moves further, and a drag never counts as a click.',
    expectedBehavior:
      'Dragging moves the FAB and it settles at the nearest edge; Alt+arrows move it by steps.',
    controls: [
      check('movable', 'Movable', true),
      choice('snap', 'Snap', 'edge', ['edge', 'corner', 'none']),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['position', 'bottom-end'],
        ['snap', String(values.snap)],
      ];
      if (values.movable) attributes.push(['movable', true]);
      mountStage(target, attributes);
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['movable', true],
      ['snap', 'edge'],
    ]),
);
