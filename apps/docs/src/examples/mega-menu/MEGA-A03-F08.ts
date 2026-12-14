import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F08',
  'Interactive content inside panels',
  'Allows search boxes, forms and buttons inside panels with correct keyboard handling, where arrow keys move focus except inside inputs, with Tab as the reliable route.',
  {
    setup: async (demo) => {
      const { s, log, button, el, doc } = demo;
      s.append(el('div', '', { slot: 'panel-products' }));
      const slot = s.querySelector('[slot=panel-products]') as HTMLElement;
      slot.append(
        el('label', 'Quick filter '),
        el('input', '', { type: 'text', 'aria-label': 'Quick filter' }),
        el('button', 'Apply'),
      );
      s.open('products');
      button('Type in the field', async () => {
        const input = slot.querySelector('input')!;
        input.focus();
        input.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'd',
            bubbles: true,
            composed: true,
          }),
        );
        await s.updateComplete;
        log('focus stays in the input: ' + (doc.activeElement === input));
      });
    },
    code: "s.append(el('div', '', { slot: 'panel-products' }));\nconst slot = s.querySelector('[slot=panel-products]') as HTMLElement;\nslot.append(el('label', 'Quick filter '), el('input', '', { type: 'text', 'aria-label': 'Quick filter' }), el('button', 'Apply'));\ns.open('products');\nbutton('Type in the field', async () => { const input = slot.querySelector('input')!; input.focus(); input.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', bubbles: true, composed: true })); await s.updateComplete; log('focus stays in the input: ' + (doc.activeElement === input)); });",
  },
);
