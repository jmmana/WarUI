import {
  warInPlaceEditorExample,
  inPlaceEditorInteract,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F11',
  'Deterministic output and fake time',
  'Produces identical output in every environment and supports fake clocks and fixed locales, so tests of animation, debounce and formatting are repeatable. Differences between engines are documented.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { clock: () => 1000 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await inPlaceEditorInteract(s, 'Grace');
        const stamps = s.getEventLog().map((entry) => entry.at);
        void stamps;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { clock: () => 1000 });
await inPlaceEditorInteract(s, 'Grace');
const stamps = s.getEventLog().map((entry) => entry.at);`,
  },
);
