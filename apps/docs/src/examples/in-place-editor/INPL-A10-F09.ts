import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F09',
  'Data adapters',
  'Lets teams connect existing data shapes, such as flat rows, nested objects or API responses, through an adapter, so the WarInPlaceEditor fits legacy models without changes. Adapters are reusable.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        name: 'name',
        adapter: (source: { name: string }) => source.name,
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.fromModel({ name: 'Grace' });
        const model = s.toModel();
        void model;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { name: 'name', adapter: (source: { name: string }) => source.name });
s.fromModel({ name: 'Grace' });
const model = s.toModel();`,
  },
);
