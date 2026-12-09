import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A01-F02',
  'Independent primary vs. menu trigger disabled states',
  'Disable the whole control or only the menu half.',
  {
    setup: ({ split, button }) => {
      button('Toggle disabled', () => (split.disabled = !split.disabled));
      button(
        'Toggle menuDisabled',
        () => (split.menuDisabled = !split.menuDisabled),
      );
    },
    code: "button('Toggle disabled', () => (split.disabled = !split.disabled));\nbutton('Toggle menuDisabled', () => (split.menuDisabled = !split.menuDisabled));",
  },
);
