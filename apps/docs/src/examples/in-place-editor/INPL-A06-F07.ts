import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F07',
  'Audit trail and change history',
  'Records who changed what and when, shows a short history with restore, and exposes it as data, with the data stored by the host. The component sends nothing by itself.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { historyLimit: 3 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        for (const next of ['b', 'c', 'd', 'e']) {
          s.startEdit();
          await s.updateComplete;
          await typeInto(s, next);
          await s.save();
        }
        const trail = s.changeHistory.map((entry) => entry.value);
        s.restoreVersion(2);
        void trail;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { historyLimit: 3 });
for (const next of ['b', 'c', 'd', 'e']) {
  s.startEdit();
  await s.updateComplete;
  await typeInto(s, next);
  await s.save();
}
const trail = s.changeHistory.map((entry) => entry.value);
s.restoreVersion(2);`,
  },
);
