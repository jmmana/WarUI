import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F02',
    title: 'Fixed versus anchored',
    description:
      'mode fixed pins the FAB to the viewport; anchored positions it inside the nearest positioned container, for panels, cards and previews.',
    expectedBehavior:
      'In anchored mode the FAB stays inside the dashed box; in fixed mode it sits on the viewport corner instead.',
    controls: [choice('mode', 'Mode', 'anchored', ['anchored', 'fixed'])],
    render(target, values) {
      mountStage(target, [
        ['position', 'bottom-end'],
        ['mode', String(values.mode)],
      ]);
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['mode', 'anchored'],
    ]),
);
