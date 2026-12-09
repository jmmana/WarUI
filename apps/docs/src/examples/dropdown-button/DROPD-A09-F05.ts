import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F05',
  'Many instances on one page',
  'Two hundred buttons on one page.',
  {
    setup: async ({ d, log, button, make }) => {
      button('Add 200', async () => {
        const start = performance.now();
        for (let i = 0; i < 200; i += 1) make({ label: `Row ${i + 1}` });
        await d.updateComplete;
        log(
          `200 created in ${Math.round(performance.now() - start)} ms; instances: ${d.diagnostics().instances}`,
        );
      });
    },
    code: "button('Add 200', async () => {\n  const start = performance.now();\n  for (let i = 0; i < 200; i += 1) make({ label: `Row ${i + 1}` });\n  await d.updateComplete;\n  log(`200 created in ${Math.round(performance.now() - start)} ms; instances: ${d.diagnostics().instances}`);\n});",
  },
);
