import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F01',
  'Automatic viewport flip & edge-shift collision avoidance',
  'Near an edge the menu flips and shifts to stay on screen.',
  {
    setup: ({ split, stage, log, button, another }) => {
      stage.style.justifyContent = 'space-between';
      another({ placement: 'bottom-start', label: 'Edge' });
      button('Toggle flip', () => log(`flip ${(split.flip = !split.flip)}`));
      button('Toggle shift', () =>
        log(`shift ${(split.shift = !split.shift)}`),
      );
    },
    code: "stage.style.justifyContent = 'space-between';\nanother({ placement: 'bottom-start', label: 'Edge' });\nbutton('Toggle flip', () => log(`flip ${(split.flip = !split.flip)}`));\nbutton('Toggle shift', () => log(`shift ${(split.shift = !split.shift)}`));",
  },
);
