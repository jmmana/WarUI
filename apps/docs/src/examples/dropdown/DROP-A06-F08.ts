import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A06-F08',
  'Refresh and live updates',
  'Items change while the highlight stays.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ drop, button }) => {
      let tick = 0;
      drop.loadItems = () =>
        Promise.resolve([
          { id: 'a', label: `Alpha (v${++tick})` },
          { id: 'b', label: `Beta (v${tick})` },
        ]);
      drop.cache = false;
      button('refresh()', () => {
        void drop.show().then(() => drop.refresh());
      });
    },
    code: "let tick = 0;\ndrop.loadItems = () => Promise.resolve([{ id: 'a', label: `Alpha (v${++tick})` }, { id: 'b', label: `Beta (v${tick})` }]);\ndrop.cache = false;\nbutton('refresh()', () => { void drop.show().then(() => drop.refresh()); });",
  },
);
