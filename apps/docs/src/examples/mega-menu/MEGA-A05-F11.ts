import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F11',
  'Content slots and custom widgets',
  'Lets hosts place any component, such as a product card, a form or a map, inside panels with sizing and lazy loading, and receive menu events. Widgets keep their own behaviour.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      s.append(el('span', 'Beta', { slot: 'end' }));
      const widget = el(
        'div',
        'Custom widget: today is ' + new Date().toDateString(),
        { slot: 'panel-products' },
      );
      s.append(widget);
      s.open('products');
      button('Read the slots', () =>
        log(
          `start: ${s.querySelector('[slot=start]')?.textContent}, end: ${s.querySelector('[slot=end]')?.textContent}, panel: ${widget.textContent}`,
        ),
      );
    },
    code: "s.append(el('span', 'Beta', { slot: 'end' }));\nconst widget = el('div', 'Custom widget: today is ' + new Date().toDateString(), { slot: 'panel-products' });\ns.append(widget);\ns.open('products');\nbutton('Read the slots', () => log(`start: ${s.querySelector('[slot=start]')?.textContent}, end: ${s.querySelector('[slot=end]')?.textContent}, panel: ${widget.textContent}`));",
  },
);
