import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F04',
  'Automatic Theme from System Preference',
  'auto follows the page and system.',
  {
    setup: ({ s, log, button }) => {
      button('Resolved', () =>
        log(`theme auto resolves to ${s.resolvedTheme}`),
      );
    },
    code: "button('Resolved', () => log(`theme auto resolves to ${s.resolvedTheme}`));",
  },
);
