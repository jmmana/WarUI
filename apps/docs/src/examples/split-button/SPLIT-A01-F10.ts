import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A01-F10',
  'Default action vs. menu-only split trigger behavior (primaryOpensMenu)',
  'With primaryOpensMenu both halves open the menu.',
  {
    setup: ({ split, log, button }) => {
      button('Toggle primaryOpensMenu', () =>
        log(
          `primaryOpensMenu ${(split.primaryOpensMenu = !split.primaryOpensMenu)}`,
        ),
      );
      split.primaryOpensMenu = true;
    },
    code: "button('Toggle primaryOpensMenu', () => log(`primaryOpensMenu ${(split.primaryOpensMenu = !split.primaryOpensMenu)}`));\nsplit.primaryOpensMenu = true;",
  },
);
