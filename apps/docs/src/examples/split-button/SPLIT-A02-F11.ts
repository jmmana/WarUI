import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F11',
  'Keyboard-only menu opening (ArrowDown, Alt+ArrowDown, Enter, Space) & item traversal',
  'ArrowDown, Alt+ArrowDown, Enter and Space open the menu; arrows move.',
  {
    setup: ({ split, log, button }) => {
      button('Focus the menu button', () => split.focusTrigger());
      button('Toggle keyboardMenu', () =>
        log(`keyboardMenu ${(split.keyboardMenu = !split.keyboardMenu)}`),
      );
      button('Toggle allowAltArrowOpen', () =>
        log(
          `allowAltArrowOpen ${(split.allowAltArrowOpen = !split.allowAltArrowOpen)}`,
        ),
      );
    },
    code: "button('Focus the menu button', () => split.focusTrigger());\nbutton('Toggle keyboardMenu', () => log(`keyboardMenu ${(split.keyboardMenu = !split.keyboardMenu)}`));\nbutton('Toggle allowAltArrowOpen', () => log(`allowAltArrowOpen ${(split.allowAltArrowOpen = !split.allowAltArrowOpen)}`));",
  },
);
