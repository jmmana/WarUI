import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A01-F09',
  'Imperative methods (open(), close(), toggle(), focusPrimary(), focusTrigger())',
  'Open, close, toggle and focus either half from code.',
  {
    setup: ({ split, button }) => {
      split.closeOnOutside = false;
      button('show()', () => void split.show());
      button('hide()', () => void split.hide());
      button('toggle()', () => void split.toggle());
      button('focusPrimary()', () => split.focusPrimary());
      button('focusTrigger()', () => split.focusTrigger());
    },
    code: "split.closeOnOutside = false;\nbutton('show()', () => void split.show());\nbutton('hide()', () => void split.hide());\nbutton('toggle()', () => void split.toggle());\nbutton('focusPrimary()', () => split.focusPrimary());\nbutton('focusTrigger()', () => split.focusTrigger());",
  },
);
