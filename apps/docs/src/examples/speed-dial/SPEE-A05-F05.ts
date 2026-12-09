import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A05-F05',
  'Accessible naming (ariaLabel / ariaLabelledby) for trigger & every action item',
  'The name comes from label, aria-label or aria-labelledby.',
  {
    setup: async ({ d, stage, log, button, el }) => {
      stage.prepend(el('span', 'Create something', { id: 'sd-caption' }));
      d.setAttribute('aria-labelledby', 'sd-caption');
      button('Read the name', async () => {
        await d.updateComplete;
        log(d.describe());
      });
    },
    code: "stage.prepend(el('span', 'Create something', { id: 'sd-caption' }));\nd.setAttribute('aria-labelledby', 'sd-caption');\nbutton('Read the name', async () => { await d.updateComplete; log(d.describe()); });",
  },
);
