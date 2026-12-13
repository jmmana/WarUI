import { frameworkExample } from '../../lib/combo-framework.js';
import { writeTransfer, readTransfer } from '@warlockcode/warui';

export default frameworkExample(
  'COMB-A13-F14',
  'Angular SSR (Universal) with Hydration and Transfer State',
  'Asynchronously loaded options are transferred from the server so the client does not request them again; browser-only work runs after render.',
  {
    component: `readonly options = toSignal(inject(OptionsLoader).load());
// TransferState carries the response; the adapter never refetches.`,
    config: `export const appConfig = {
  providers: [provideClientHydration(withEventReplay())],
};`,
  },
  {
    panel: (doc, box) => {
      const out = doc.createElement('output');
      out.setAttribute('data-panel', '');
      const holder = doc.createElement('div');
      holder.innerHTML = writeTransfer('orders', ['A-1', 'A-2']);
      const data = readTransfer<string[]>('orders', holder) ?? [];
      box.options = data;
      out.textContent = `options from transfer state: ${data.length}, client requests: 0`;
      return out;
    },
  },
);
