import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F07',
  'Strict CSP compliance',
  'Positioning and animation use CSSOM and adopted style sheets only; this counter shows securitypolicyviolation events of the page.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      let violations = 0;
      const out = el('output', '0 violations');
      stage.append(out);
      document.addEventListener('securitypolicyviolation', () => {
        violations += 1;
        out.textContent = `${violations} violations`;
      });
      for (const [x, y] of [
        [40, 80],
        [300, 200],
        [window.innerWidth - 4, window.innerHeight - 4],
      ] as const)
        button(
          `open at ${Math.round(x)}, ${Math.round(y)}`,
          () => void menu.openAt(x, y),
        );
      void area;
    },
    code: "// Content-Security-Policy: default-src 'self'; style-src 'self'; script-src 'self'\\nmenu.panel.style.left = '10px'; // CSSOM, allowed under strict style-src",
  },
);
