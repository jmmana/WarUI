import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F07',
  'Server-side error mapping',
  "Maps server errors, such as field errors, rate limits and permission failures, to messages on the editor, keeping the user's text and offering retry or discard. Unknown errors get a safe message.",
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        saveHandler: () =>
          Promise.reject(Object.assign(new Error('dup'), { code: 'E_DUP' })),
        mapError: (error: unknown) =>
          (error as { code?: string }).code === 'E_DUP'
            ? 'Name already used'
            : 'Failed',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        await s.save();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { saveHandler: () => Promise.reject(Object.assign(new Error('dup'), { code: 'E_DUP' })), mapError: (error: unknown) => ((error as { code?: string }).code === 'E_DUP' ? 'Name already used' : 'Failed') });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
await s.save();`,
  },
);
