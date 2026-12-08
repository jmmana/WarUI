import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A10-F09',
  'Data adapters',
  'An adapter converts a key-label object while the display stays.',
  {
    setup: async ({ s, log, button }) => {
      const { warListBoxRecordAdapter } = await import('@warlockcode/warui');
      s.adapter = warListBoxRecordAdapter as never;
      button('model = {co, mx}', () => {
        s.model = { co: 'Colombia', mx: 'Mexico' };
      });
      button('Read model', () => log(s.model));
    },
    code: "const { warListBoxRecordAdapter } = await import('@warlockcode/warui');\ns.adapter = warListBoxRecordAdapter as never;\nbutton('model = {co, mx}', () => { s.model = { co: 'Colombia', mx: 'Mexico' }; });\nbutton('Read model', () => log(s.model));",
  },
);
