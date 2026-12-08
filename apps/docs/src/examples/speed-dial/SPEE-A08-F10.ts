import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A08-F10',
  'Tree-shakeable ESM subpaths & zero third-party runtime dependencies',
  'Only the speed dial module is imported.',
  {
    setup: async ({ d, stage, log, button, el, make }) => {
      d.remove();
      stage.append(el('div', 'Import on demand', { 'data-demo': '' }));
      button('Load the module', async () => {
        await import('@warlockcode/warui/components/speed-dial/war-speed-dial');
        const node = make({ label: 'Loaded on demand', icon: '+' });
        log(`defined: ${!!customElements.get(node.localName)}`);
      });
    },
    code: "d.remove();\nstage.append(el('div', 'Import on demand', { 'data-demo': '' }));\nbutton('Load the module', async () => {\n  await import('@warlockcode/warui/components/speed-dial/war-speed-dial');\n  const node = make({ label: 'Loaded on demand', icon: '+' });\n  log(`defined: ${!!customElements.get(node.localName)}`);\n});",
  },
);
