import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F02',
  'Address and structured text',
  'Edits an address as several lines or a single line with suggestions, formatted for the display state according to country, and returns it as structured data. Lookup is optional.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        type: 'address',
        value: '',
        debounce: 5,
        loadOptions: (query: string) =>
          Promise.resolve(
            ['1 Main St, Springfield', '1 Main Ave', '9 Elm St'].filter(
              (address) => address.startsWith(query),
            ),
          ),
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, '1 Main');
        await new Promise((done) => setTimeout(done, 30));
        await s.updateComplete;
        const found = s.lookupResults;
        await typeInto(s, '1 Main St, Springfield');
        await s.save();
        void found;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'address', value: '', debounce: 5, loadOptions: (query: string) => Promise.resolve(['1 Main St, Springfield', '1 Main Ave', '9 Elm St'].filter((address) => address.startsWith(query))) });
s.startEdit();
await s.updateComplete;
await typeInto(s, '1 Main');
await new Promise((done) => setTimeout(done, 30));
await s.updateComplete;
const found = s.lookupResults;
await typeInto(s, '1 Main St, Springfield');
await s.save();`,
  },
);
