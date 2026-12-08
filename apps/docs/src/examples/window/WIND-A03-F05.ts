import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F05',
  title: 'Tile and cascade',
  description: 'One command arranges every window, with undo.',
  expected: 'Tile, cascade and undo.',
  windows: [
    { heading: 'A', x: '10', y: '10' },
    { heading: 'B', x: '40', y: '40' },
    { heading: 'C', x: '70', y: '70' },
  ],
  setup: ({ wins, button }) => {
    const manager = async () => (await import('@warlockcode/warui')).windows;
    button('Cascade', async () => (await manager()).cascade(wins));
    button('Undo', async () => (await manager()).undoArrange());
  },
});
