import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A08-F11',
  'Lazy loading and bundlers',
  'Only the component module is imported when it is first needed.',
  {
    setup: async ({ d, stage, log, button, el, make }) => {
      d.remove();
      stage.append(
        el('div', 'The module has not been requested by this demo yet.', {
          'data-demo': '',
        }),
      );
      button('Load and create', async () => {
        await import('@warlockcode/warui/components/dropdown-button/war-dropdown-button');
        const node = make({ label: 'Loaded on demand' });
        log(`defined: ${!!customElements.get(node.localName)}`);
      });
    },
    code: "d.remove();\nstage.append(el('div', 'The module has not been requested by this demo yet.', { 'data-demo': '' }));\nbutton('Load and create', async () => {\n  await import('@warlockcode/warui/components/dropdown-button/war-dropdown-button');\n  const node = make({ label: 'Loaded on demand' });\n  log(`defined: ${!!customElements.get(node.localName)}`);\n});",
  },
);
