import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A10-F09',
  'Data adapters',
  'An adapter turns existing rows into panes.',
  {
    setup: async ({ s, log, button }) => {
      const { warSplitterRowsAdapter } = await import('@warlockcode/warui');
      s.replaceChildren();
      s.adapter = warSplitterRowsAdapter;
      s.panes = [
        { name: 'Orders', description: 'From a database row' },
        { name: 'Stock', description: 'No reshaping by hand' },
      ] as never;
      button('Read', async () => {
        await s.updateComplete;
        log(s.asText());
      });
    },
    code: "const { warSplitterRowsAdapter } = await import('@warlockcode/warui');\ns.replaceChildren();\ns.adapter = warSplitterRowsAdapter;\ns.panes = [{ name: 'Orders', description: 'From a database row' }, { name: 'Stock', description: 'No reshaping by hand' }] as never;\nbutton('Read', async () => { await s.updateComplete; log(s.asText()); });",
  },
);
