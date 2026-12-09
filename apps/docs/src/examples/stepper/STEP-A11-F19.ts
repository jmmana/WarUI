import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F19',
  'Route-Change Accessibility & Title Sync',
  'title-sync puts the step in the document title and focus moves to the panel.',
  {
    attributes: [
      ['title-sync', true],
      ['focus-target', 'panel'],
    ],
    setup: ({ s, log, button }) => {
      const title = document.title;
      button('Next', async () => {
        await s.next();
        log(document.title);
      });
      button('Restore title', () => {
        document.title = title;
      });
    },
    code: "const title = document.title;\nbutton('Next', async () => { await s.next(); log(document.title); });\nbutton('Restore title', () => { document.title = title; });",
  },
);
