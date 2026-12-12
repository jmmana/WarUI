import {
  warInPlaceEditorExample,
  press,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F03',
  'Table and grid cell editing',
  'Works as a cell editor in tables and grids with Tab and arrow movement between cells, save on moving away, and styles that fit dense rows. Validation shows in the cell.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        cellMode: true,
        commitOn: 'enter',
        moveOnSave: 'next',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const moves: string[] = [];
        s.addEventListener('war-move', (event) =>
          moves.push((event as CustomEvent<{ to: string }>).detail.to),
        );
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        await press(s, 'Enter');
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Alan');
        await press(s, 'Tab');
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { cellMode: true, commitOn: 'enter', moveOnSave: 'next' });
const moves: string[] = [];
s.addEventListener('war-move', (event) => moves.push((event as CustomEvent<{ to: string }>).detail.to));
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
await press(s, 'Enter');
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Alan');
await press(s, 'Tab');`,
  },
);
