import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F09',
  'High contrast and forced colours',
  'Stays readable in forced-colours and high-contrast modes, with borders, markers, selection and focus drawn with system colours and no information carried by colour alone. Patterns or labels distinguish categories.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { forcedColors: 'active' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { forcedColors: 'active' });
await s.updateComplete;`,
  },
);
