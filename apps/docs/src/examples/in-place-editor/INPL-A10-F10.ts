import {
  warInPlaceEditorExample,
  Editor,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F10',
  'Portals and micro-frontends',
  'Lets popups render into a chosen container, with scoped registration and prefixes so several versions or apps share a page without clashes, and cleans up containers on removal. Styles stay scoped.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const tag = Editor().registerAs('acme');
        const scoped = document.createElement(tag) as typeof s;
        s.parentElement?.append(scoped);
        await scoped.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const tag = Editor().registerAs('acme');
const scoped = document.createElement(tag) as typeof s;
s.parentElement?.append(scoped);
await scoped.updateComplete;`,
  },
);
