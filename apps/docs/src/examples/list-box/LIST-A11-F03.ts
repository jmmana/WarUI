import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F03',
  'Incremental updates and animation',
  'Only changed rows are patched: other option nodes are reused.',
  {
    setup: async ({ s, log, button }) => {
      button('Update and compare', async () => {
        const before = s.shadowRoot!.querySelector('[data-value=pear]');
        s.add({ value: 'fig', text: 'Fig' });
        await s.updateComplete;
        log(
          `same node: ${before === s.shadowRoot!.querySelector('[data-value=pear]')}`,
        );
      });
    },
    code: "button('Update and compare', async () => { const before = s.shadowRoot!.querySelector('[data-value=pear]'); s.add({ value: 'fig', text: 'Fig' }); await s.updateComplete; log(`same node: ${before === s.shadowRoot!.querySelector('[data-value=pear]')}`); });",
  },
);
