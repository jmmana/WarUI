import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A09-F02',
  'Shared Constructable Stylesheets (adoptedStyleSheets) across instances',
  'Instances share the same constructed stylesheets.',
  {
    setup: async ({ d, log, button, make }) => {
      const second = make({ label: 'Second', icon: '+' });
      button('Compare sheets', async () => {
        await second.updateComplete;
        log(
          `same sheet object: ${d.shadowRoot!.adoptedStyleSheets[0] === second.shadowRoot!.adoptedStyleSheets[0]}`,
        );
      });
    },
    code: "const second = make({ label: 'Second', icon: '+' });\nbutton('Compare sheets', async () => { await second.updateComplete; log(`same sheet object: ${d.shadowRoot!.adoptedStyleSheets[0] === second.shadowRoot!.adoptedStyleSheets[0]}`); });",
  },
);
