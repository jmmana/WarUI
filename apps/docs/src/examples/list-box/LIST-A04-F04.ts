import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F04',
  'Drag between lists',
  'Drag options to another list in the same group; copy or move, with a drop rule.',
  {
    attributes: [
      ['label', 'Drag from here'],
      ['drag-group', 'fruit'],
      ['multiple', true],
    ],
    setup: ({ s, log, button, make }) => {
      const basket = make({
        label: 'Basket (no tropical fruit)',
        'drag-group': 'fruit',
      });
      basket.items = [];
      basket.dropRule = (item) => item['family'] !== 'Tropical';
      button('Copy instead of move', () => {
        s.copyOnDrop = !s.copyOnDrop;
        log(`copy: ${s.copyOnDrop}`);
      });
    },
    code: "const basket = make({ label: 'Basket (no tropical fruit)', 'drag-group': 'fruit' });\nbasket.items = [];\nbasket.dropRule = (item) => item['family'] !== 'Tropical';\nbutton('Copy instead of move', () => { s.copyOnDrop = !s.copyOnDrop; log(`copy: ${s.copyOnDrop}`); });",
  },
);
