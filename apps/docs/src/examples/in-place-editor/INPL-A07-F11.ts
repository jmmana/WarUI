import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F11',
  'Touch and magnification',
  'Keeps targets large enough for fingers, works at four times zoom and with large text, and avoids layouts that need horizontal scrolling for a single view. Spacing prevents accidental activation.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { touchTargets: 'large', size: 'lg' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { touchTargets: 'large', size: 'lg' });
await s.updateComplete;`,
  },
);
