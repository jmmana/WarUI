import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F05',
  'Dynamic slotted content mutation while preserving dimensions',
  'Keeps configured `width` and `height` intact when slotted children change, update, or are added/removed dynamically unless `height="auto"` is used.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      button('Resize first', async () => {
        await drag(s, 'se', 50, 30);
        log('size ' + size(s));
      });
      button('Add content', () => {
        s.append(el('p', 'Added later, a second paragraph.'));
        log('after adding: ' + size(s));
      });
      button('Remove content', () => {
        s.replaceChildren();
        log('after removing: ' + size(s));
      });
    },
    code: "button('Resize first', async () => { await drag(s, 'se', 50, 30); log('size ' + size(s)); });\nbutton('Add content', () => { s.append(el('p', 'Added later, a second paragraph.')); log('after adding: ' + size(s)); });\nbutton('Remove content', () => { s.replaceChildren(); log('after removing: ' + size(s)); });",
  },
);
