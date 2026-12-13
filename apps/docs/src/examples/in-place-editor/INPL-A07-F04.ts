import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F04',
  'Screen-reader announcements',
  'Announces meaningful changes such as a new editable value, a changed text and the editing state or an error through a polite live region, grouping bursts into one message. Verbosity is adjustable.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { announceLevel: 'verbose' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const messages: string[] = [];
        s.addEventListener('war-announce', (event) =>
          messages.push(
            (event as CustomEvent<{ message: string }>).detail.message,
          ),
        );
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        await s.save();
        const count = messages.length;
        s.announceLevel = 'off';
        s.startEdit();
        await s.updateComplete;
        s.cancel();
        void count;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { announceLevel: 'verbose' });
const messages: string[] = [];
s.addEventListener('war-announce', (event) => messages.push((event as CustomEvent<{ message: string }>).detail.message));
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
await s.save();
const count = messages.length;
s.announceLevel = 'off';
s.startEdit();
await s.updateComplete;
s.cancel();`,
  },
);
