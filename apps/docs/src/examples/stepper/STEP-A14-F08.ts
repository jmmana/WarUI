import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F08',
  'E2E Selector Helpers',
  'warStepperLocators maps stepper intents to selectors; the matched part is outlined.',
  {
    setup: ({ s, log, button }) => {
      const show = async (name: 'activeStep' | 'nextButton' | 'backButton') => {
        const { warStepperLocators } = await import('@warlockcode/warui');
        const selector = warStepperLocators()[name]();
        log(`${name}: ${selector}`);
        const target = s.shadowRoot?.querySelector<HTMLElement>(selector);
        log(target ? `matched <${target.tagName.toLowerCase()}>` : 'no match');
        target?.focus();
      };
      button('activeStep()', () => show('activeStep'));
      button('nextButton()', () => show('nextButton'));
      button('backButton()', () => show('backButton'));
    },
    code: "const locators = warStepperLocators();\nawait page.locator(locators.step('payment')).click();",
  },
);
