import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F11',
  'Lazy loading and bundlers',
  'Only the module of this element needs to be imported, when it is needed.',
  {
    setup: async ({ log, button }) => {
      button('Import the module', async () => {
        await import('@warlockcode/warui/components/signature-pad/war-signature-pad');
        log(`defined: ${Boolean(customElements.get('war-signature-pad'))}`);
      });
    },
    code: "button('Import the module', async () => { await import('@warlockcode/warui/components/signature-pad/war-signature-pad'); log(`defined: ${Boolean(customElements.get('war-signature-pad'))}`); });",
  },
);
