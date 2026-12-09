import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A03-F01',
  'Handle styles',
  'Round, square or bar handles, or your own icon.',
  {
    setup: ({ s, button, el }) => {
      button('round', () => {
        s.handle = 'round';
      });
      button('square', () => {
        s.handle = 'square';
      });
      button('bar', () => {
        s.handle = 'bar';
      });
      button('Own icon', () => s.append(el('span', '◆', { slot: 'handle' })));
    },
    code: "button('round', () => { s.handle = 'round'; });\nbutton('square', () => { s.handle = 'square'; });\nbutton('bar', () => { s.handle = 'bar'; });\nbutton('Own icon', () => s.append(el('span', '◆', { slot: 'handle' })));",
  },
);
