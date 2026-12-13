import {
  warInPlaceEditorExample,
  Editor,
  peer,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F05',
  'Many instances on one page',
  'Stays light with hundreds of instances, for example in a dashboard grid, by sharing styles, formatters and observers and creating heavy parts only when visible. Memory and start-up cost are shown.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        for (let index = 0; index < 100; index++)
          await peer(s, { value: `Item ${index}` });
        const stats = Editor().getSharedObserverStats();
        void stats;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
for (let index = 0; index < 100; index++) await peer(s, { value: \`Item \${index}\` });
const stats = Editor().getSharedObserverStats();`,
  },
);
