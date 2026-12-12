import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F11',
  'Offline and retry queue',
  'Queues saves while offline and sends them in order when the connection returns, with a visible pending marker and a retry button, and merges repeated edits to the same field. The queue survives reloads.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { offlineQueue: true });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const sent: unknown[] = [];
        s.saveHandler = (value) => {
          sent.push(value);
          return Promise.resolve(value);
        };
        s.online = false;
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Later');
        await s.save();
        const queued = s.pending;
        s.online = true;
        await s.flush();
        void queued;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { offlineQueue: true });
const sent: unknown[] = [];
s.saveHandler = (value) => { sent.push(value); return Promise.resolve(value); };
s.online = false;
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Later');
await s.save();
const queued = s.pending;
s.online = true;
await s.flush();`,
  },
);
