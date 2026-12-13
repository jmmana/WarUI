import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F09',
  'Mentions and references',
  'Edits text that can contain mentions or references to other records, with suggestions after a trigger character and a chip in the display, stored as structured parts. Missing references are marked.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        mentions: ['ada', 'grace', 'alan'],
        triggerChars: ['@'],
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'hi @g');
        const grace = s.mentionSuggestions();
        await typeInto(s, 'hi @a');
        const a = s.mentionSuggestions();
        void grace;
        void a;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { mentions: ['ada', 'grace', 'alan'], triggerChars: ['@'] });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'hi @g');
const grace = s.mentionSuggestions();
await typeInto(s, 'hi @a');
const a = s.mentionSuggestions();`,
  },
);
