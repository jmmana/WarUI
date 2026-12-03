import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F11',
    title: 'Safe areas and keyboards',
    description:
      'The FAB keeps clear of device safe areas (notches, home indicators) using --war-safe-area-inset-* tokens, and lifts above the on-screen keyboard. safe-area=false turns both off.',
    expectedBehavior:
      'The stage simulates a 40px bottom inset: with safe-area on the FAB sits higher than with it off.',
    controls: [check('safe-area', 'Respect safe areas', true)],
    render(target, values) {
      mountStage(
        target,
        [
          ['position', 'bottom-end'],
          ['safe-area', String(values['safe-area'])],
        ],
        { style: '--war-safe-area-inset-bottom:40px;' },
      );
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['safe-area', 'true'],
    ]),
);
