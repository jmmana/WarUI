import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F13',
  'Async Options in the Cell Editor',
  'Options load when the editor opens, with an in-cell loading state.',
  {
    attributes: [['label', 'Async Options in the Cell Editor']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `'set the source property; the loading state shows in the cell while options load'`,
  },
);
