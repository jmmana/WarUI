import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F01',
  'Role and accessible name',
  'The button takes its name and description from aria attributes.',
  {
    setup: async ({ d, stage, log, button, el }) => {
      const caption = el('span', 'Document actions', { id: 'dd-caption' });
      stage.prepend(caption);
      d.setAttribute('aria-labelledby', 'dd-caption');
      d.setAttribute('aria-description', 'Opens a menu of four actions');
      d.requestUpdate();
      button('Read the button', async () => {
        await d.updateComplete;
        const trigger = d.shadowRoot!.querySelector(
          '[part~="trigger-button"]',
        )!;
        log(
          `name: ${trigger.getAttribute('aria-label')} · description: ${trigger.getAttribute('aria-description')}`,
        );
      });
    },
    code: "const caption = el('span', 'Document actions', { id: 'dd-caption' });\nstage.prepend(caption);\nd.setAttribute('aria-labelledby', 'dd-caption');\nd.setAttribute('aria-description', 'Opens a menu of four actions');\nd.requestUpdate();\nbutton('Read the button', async () => {\n  await d.updateComplete;\n  const trigger = d.shadowRoot!.querySelector('[part~=\"trigger-button\"]')!;\n  log(`name: ${trigger.getAttribute('aria-label')} · description: ${trigger.getAttribute('aria-description')}`);\n});",
  },
);
