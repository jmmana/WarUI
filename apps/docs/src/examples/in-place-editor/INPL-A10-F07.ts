import {
  warInPlaceEditorExample,
  shadowText,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F07',
  'Server-side rendering and hydration',
  'Renders the component on the server, including a static first view where possible, and hydrates without mismatch or flicker, with browser-only features started on the client. Output is the same in every locale.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const template = document.createElement('template');
        template.innerHTML =
          '<war-in-place-editor type="text" value="Server text" label="Name"></war-in-place-editor>';
        const adopted = document.importNode(template.content, true);
        s.parentElement?.append(adopted);
        const hydrated = s.parentElement?.querySelectorAll(
          'war-in-place-editor',
        )[1] as typeof s;
        await hydrated.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const template = document.createElement('template');
template.innerHTML = '<war-in-place-editor type="text" value="Server text" label="Name"></war-in-place-editor>';
const adopted = document.importNode(template.content, true);
s.parentElement?.append(adopted);
const hydrated = s.parentElement?.querySelectorAll('war-in-place-editor')[1] as typeof s;
await hydrated.updateComplete;`,
  },
);
