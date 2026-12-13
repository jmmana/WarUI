import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F10',
  'Events, hooks and API',
  'Provides events for start, change, validate, save, cancel and error, hooks that can modify or cancel actions, and methods for everything, with typed details. Order is documented.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const block = (event: Event) => event.preventDefault();
        s.addEventListener('war-beforesave', block);
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        const blocked = await s.save();
        const kept = s.getValue();
        s.removeEventListener('war-beforesave', block);
        const ok = await s.save();
        void blocked;
        void kept;
        void ok;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const block = (event: Event) => event.preventDefault();
s.addEventListener('war-beforesave', block);
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
const blocked = await s.save();
const kept = s.getValue();
s.removeEventListener('war-beforesave', block);
const ok = await s.save();`,
  },
);
