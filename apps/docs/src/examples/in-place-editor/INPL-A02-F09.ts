import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F09',
  'Autocomplete and remote lookup',
  'Edits with suggestions from the host or a server, with debouncing, loading and empty states, and keeps the chosen entry as an object with a label. The display shows the label.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        type: 'autocomplete',
        value: '',
        debounce: 5,
        loadOptions: (query: string) =>
          Promise.resolve(
            ['apple', 'apricot', 'banana'].filter((name) =>
              name.startsWith(query),
            ),
          ),
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'ap');
        await new Promise((done) => setTimeout(done, 30));
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'autocomplete', value: '', debounce: 5, loadOptions: (query: string) => Promise.resolve(['apple', 'apricot', 'banana'].filter((name) => name.startsWith(query))) });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'ap');
await new Promise((done) => setTimeout(done, 30));
await s.updateComplete;`,
  },
);
