import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F10',
  'Custom templates and slots',
  'Lets teams replace labels, tooltips, headers and empty states with their own markup through named slots while keeping behaviour. Defaults remain when slots are empty.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { value: '' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const hole = document.createElement('span');
        hole.slot = 'empty';
        hole.textContent = 'Nothing yet';
        s.append(hole);
        await s.updateComplete;
        const slot = s.shadowRoot?.querySelector(
          'slot[name=empty]',
        ) as HTMLSlotElement;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { value: '' });
const hole = document.createElement('span');
hole.slot = 'empty';
hole.textContent = 'Nothing yet';
s.append(hole);
await s.updateComplete;
const slot = s.shadowRoot?.querySelector('slot[name=empty]') as HTMLSlotElement;`,
  },
);
