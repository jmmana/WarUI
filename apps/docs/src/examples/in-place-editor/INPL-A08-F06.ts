import {
  warInPlaceEditorExample,
  settle,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F06',
  'State attributes for styling',
  'Reflects state on the elements, such as hovered, selected, focused, disabled, loading and empty, so styles react without scripts. The set is documented and stable.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        saveHandler: (value: unknown) =>
          new Promise((done) => setTimeout(() => done(value), 20)),
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const states = [s.getAttribute('data-state')];
        s.startEdit();
        await s.updateComplete;
        states.push(s.getAttribute('data-state'));
        await typeInto(s, 'Grace');
        const pending = s.save();
        await settle(s);
        states.push(s.getAttribute('data-state'));
        await pending;
        await settle(s);
        states.push(s.getAttribute('data-state'));
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { saveHandler: (value: unknown) => new Promise((done) => setTimeout(() => done(value), 20)) });
const states = [s.getAttribute('data-state')];
s.startEdit();
await s.updateComplete;
states.push(s.getAttribute('data-state'));
await typeInto(s, 'Grace');
const pending = s.save();
await settle(s);
states.push(s.getAttribute('data-state'));
await pending;
await settle(s);
states.push(s.getAttribute('data-state'));`,
  },
);
