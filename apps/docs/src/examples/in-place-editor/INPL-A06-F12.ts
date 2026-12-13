import {
  warInPlaceEditorExample,
  peer,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F12',
  'Persisted display preferences',
  'Remembers user choices such as edit trigger and button visibility across pages and visits under a key chosen by the host, with a reset. Storage can be replaced.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { persistKey: 'in-place-editor-prefs' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.density = 'compact';
        s.truncate = true;
        s.savePreferences();
        const other = await peer(s, { persistKey: 'in-place-editor-prefs' });
        s.resetPreferences();
        void other;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { persistKey: 'in-place-editor-prefs' });
s.density = 'compact';
s.truncate = true;
s.savePreferences();
const other = await peer(s, { persistKey: 'in-place-editor-prefs' });
s.resetPreferences();`,
  },
);
