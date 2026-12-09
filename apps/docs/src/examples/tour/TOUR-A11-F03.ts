import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F03',
  'Incremental updates and animation',
  'Updates reuse the same card element and can be made without animation.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Update title', async () => {
        const before = s.shadowRoot!.querySelector('.card');
        s.steps = s.steps.map((step) => ({ ...step, title: `${step.title}!` }));
        await s.updateComplete;
        log(
          `same card element: ${before === s.shadowRoot!.querySelector('.card')}`,
        );
      });
      button('Animation off', () => (s.animation = false));
    },
    code: "show();\nbutton('Update title', async () => { const before = s.shadowRoot!.querySelector('.card'); s.steps = s.steps.map((step) => ({ ...step, title: `${step.title}!` })); await s.updateComplete; log(`same card element: ${before === s.shadowRoot!.querySelector('.card')}`); });\nbutton('Animation off', () => (s.animation = false));",
  },
);
