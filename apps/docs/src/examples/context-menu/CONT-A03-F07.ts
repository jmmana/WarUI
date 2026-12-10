import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A03-F07',
  'Boundary element constraint',
  'Collision detection uses the boundary box instead of the viewport, so the menu stays inside the canvas.',
  {
    attributes: [['boundary', '#cont-a03-f07-canvas']],
    setup: ({ menu, area, stage, el, button, log }) => {
      const canvas = el('div', 'Canvas boundary', {
        id: 'cont-a03-f07-canvas',
      });
      canvas.style.cssText =
        'position:relative;inline-size:20rem;block-size:12rem;border:2px solid;padding:.5rem';
      stage.append(canvas);
      const report = () =>
        void menu.updateComplete.then(() => {
          const panel =
            menu.shadowRoot!.querySelector<HTMLElement>('[part="panel"]')!;
          const p = panel.getBoundingClientRect();
          const b = canvas.getBoundingClientRect();
          log(
            `inside boundary: ${p.left >= b.left - 1 && p.right <= b.right + 1 && p.top >= b.top - 1 && p.bottom <= b.bottom + 1}`,
          );
        });
      button('open near canvas corner', () => {
        const b = canvas.getBoundingClientRect();
        void menu
          .openAt(b.right - 6, b.bottom - 6)
          .then(() => setTimeout(report, 50));
      });
      const toggle = button('boundary: canvas', () => {
        menu.boundary = menu.boundary ? null : '#cont-a03-f07-canvas';
        toggle.textContent = `boundary: ${menu.boundary ? 'canvas' : 'viewport'}`;
      });
    },
    code: "menu.boundary = '#canvas'; // selector or element\\nawait menu.openAt(x, y);",
  },
);
