import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F22',
  'Lazy rendering',
  'With lazy, a pane content is only rendered after the pane was active once.',
  {
    attributes: [['lazy', true]],
    setup: ({ s, log, button }) => {
      const slots = () =>
        log(
          `rendered contents: ${s.shadowRoot?.querySelectorAll('.panel slot').length}`,
        );
      slots();
      button('Activate index.ts', async () => {
        s.activatePane('index');
        await s.updateComplete;
        slots();
      });
    },
    code: "const slots = () => log(`rendered contents: ${s.shadowRoot?.querySelectorAll('.panel slot').length}`);\nslots();\nbutton('Activate index.ts', async () => {\n  s.activatePane('index');\n  await s.updateComplete;\n  slots();\n});",
  },
);
