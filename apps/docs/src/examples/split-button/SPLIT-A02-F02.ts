import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F02',
  'Outside-click, Escape key & scroll dismissal rules',
  'Outside click, Escape and scroll dismissal can each be switched.',
  {
    setup: ({ split, log, button }) => {
      split.addEventListener('war-open-change', (event) =>
        log(
          `reason ${(event as CustomEvent<{ reason: string }>).detail.reason}`,
        ),
      );
      button('Toggle closeOnOutside', () =>
        log(`outside ${(split.closeOnOutside = !split.closeOnOutside)}`),
      );
      button('Toggle closeOnEscape', () =>
        log(`escape ${(split.closeOnEscape = !split.closeOnEscape)}`),
      );
      button('Toggle closeOnScroll', () =>
        log(`scroll ${(split.closeOnScroll = !split.closeOnScroll)}`),
      );
    },
    code: "split.addEventListener('war-open-change', (event) => log(`reason ${(event as CustomEvent<{ reason: string }>).detail.reason}`));\nbutton('Toggle closeOnOutside', () => log(`outside ${(split.closeOnOutside = !split.closeOnOutside)}`));\nbutton('Toggle closeOnEscape', () => log(`escape ${(split.closeOnEscape = !split.closeOnEscape)}`));\nbutton('Toggle closeOnScroll', () => log(`scroll ${(split.closeOnScroll = !split.closeOnScroll)}`));",
  },
);
