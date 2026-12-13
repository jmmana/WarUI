import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F11',
  'Markup and attribute configuration',
  'Configures the editor with plain attributes and child markup, such as a name, type and options, so content authors can use it in static pages without scripting. Attributes and properties stay in sync.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const holder = document.createElement('div');
        holder.innerHTML =
          '<war-in-place-editor type="email" value="a@b.co" label="Mail" required max-length="30" show-buttons></war-in-place-editor>';
        s.parentElement?.append(holder);
        const parsed = holder.firstElementChild as typeof s;
        await parsed.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const holder = document.createElement('div');
holder.innerHTML = '<war-in-place-editor type="email" value="a@b.co" label="Mail" required max-length="30" show-buttons></war-in-place-editor>';
s.parentElement?.append(holder);
const parsed = holder.firstElementChild as typeof s;
await parsed.updateComplete;`,
  },
);
