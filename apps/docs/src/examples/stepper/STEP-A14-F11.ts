import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F11',
  'Automated accessibility audit',
  'Checks the live DOM for the state attributes every step must expose.',
  {
    setup: ({ s, log, button }) => {
      const audit = () => {
        const root = s.shadowRoot!;
        const current = root.querySelectorAll('[aria-current="step"]').length;
        const unnamed = [
          ...root.querySelectorAll('[role="tab"], button'),
        ].filter(
          (node) =>
            !(node.textContent?.trim() || node.getAttribute('aria-label')),
        ).length;
        log(
          `aria-current=step: ${current} (${current === 1 ? 'pass' : 'FAIL'}); unnamed controls: ${unnamed} (${unnamed === 0 ? 'pass' : 'FAIL'})`,
        );
      };
      button('Run audit', audit);
      button('Next, then audit', async () => {
        await s.next();
        audit();
      });
    },
    code: "const current = s.shadowRoot.querySelectorAll('[aria-current=\"step\"]').length;\nlog(`aria-current=step: ${current} (${current === 1 ? 'pass' : 'FAIL'})`);",
  },
);
