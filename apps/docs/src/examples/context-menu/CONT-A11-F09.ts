import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F09',
  'Safe fallback without measurement APIs',
  'Open and close keep working when bounding rectangles throw or are empty; coordinates never go negative.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      const toggle = button('fallback layout: off', () => {
        const on = toggle.textContent!.endsWith('off');
        toggle.textContent = `fallback layout: ${on ? 'on' : 'off'}`;
        const proto = Element.prototype as {
          getBoundingClientRect: () => DOMRect;
        };
        if (on) {
          (window as unknown as { __rect?: () => DOMRect }).__rect =
            proto.getBoundingClientRect;
          proto.getBoundingClientRect = () => {
            throw new TypeError('no layout');
          };
        } else
          proto.getBoundingClientRect = (
            window as unknown as { __rect: () => DOMRect }
          ).__rect;
      });
      button('open at (-40, 120) and close', () => {
        void menu.openAt(-40, 120).then(async () => {
          await new Promise((done) => setTimeout(done, 80));
          const panel =
            menu.shadowRoot!.querySelector<HTMLElement>('[part="panel"]')!;
          log(
            `open=${menu.open}, left=${panel.style.left}, top=${panel.style.top}`,
          );
          await menu.hide();
          log(`closed=${!menu.open}`);
        });
      });
      void area;
    },
    code: '// reposition() catches measurement errors and clamps left/top to >= 0\\nawait menu.openAt(100, 120);',
  },
);
