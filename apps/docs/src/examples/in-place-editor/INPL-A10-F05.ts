import {
  warInPlaceEditorExample,
  inPlaceEditorInteract,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F05',
  'Blazor integration',
  'Provides a Blazor component with binding, render fragments, callbacks and culture support, for server, WebAssembly and static rendering, with data passed without manual interop. Large data sets are streamed.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        let payload = '';
        s.addEventListener('war-change', (event) => {
          payload = JSON.stringify((event as CustomEvent).detail);
        });
        await inPlaceEditorInteract(s, 'Grace');
        const parsed = JSON.parse(payload) as {
          value: string;
          previous: string;
        };
        void parsed;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
let payload = '';
s.addEventListener('war-change', (event) => { payload = JSON.stringify((event as CustomEvent).detail); });
await inPlaceEditorInteract(s, 'Grace');
const parsed = JSON.parse(payload) as { value: string; previous: string };`,
  },
);
