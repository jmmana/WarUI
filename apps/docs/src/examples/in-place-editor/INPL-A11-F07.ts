import {
  warInPlaceEditorExample,
  settle,
  shadowText,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F07',
  'Error boundaries and recovery',
  'Contains errors from custom renderers, adapters, formatters and handlers so the component keeps working, shows a clear error state, reports to the host and offers retry. The last good view is kept.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        displayTemplate: () => {
          throw new Error('bad template');
        },
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await settle(s);
        await settle(s);
        const shown = shadowText(s);
        const types = s.getEventLog().map((entry) => entry.type);
        s.displayTemplate = null;
        s.retry();
        await settle(s);
        void shown;
        void types;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { displayTemplate: () => { throw new Error('bad template'); } });
await settle(s);
await settle(s);
const shown = shadowText(s);
const types = s.getEventLog().map((entry) => entry.type);
s.displayTemplate = null;
s.retry();
await settle(s);`,
  },
);
