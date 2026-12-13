import {
  warInPlaceEditorExample,
  display,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F06',
  'Item-level semantics',
  'Exposes each editable value with its own name, value, position and state, so users can move through them one at a time and hear where they are. Groups and levels are described.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { ariaPosinset: 2, ariaSetsize: 5 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { ariaPosinset: 2, ariaSetsize: 5 });
await s.updateComplete;`,
  },
);
