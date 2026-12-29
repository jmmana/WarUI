import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F15',
  'Logical properties in the theme',
  'An accent border and a corner radius stay on their logical side in both directions.',
  {
    code: "{ dir: 'ltr' }",
    setup({ s, language, select, range, panel }) {
      const css = panel();
      const rule = new CSSStyleSheet();
      let side = 'inline-start';
      let radius = 8;
      const draw = () => {
        rule.replaceSync(
          `.tile { border-${side}: 4px solid currentcolor; border-start-start-radius: ${radius}px; }`,
        );
        const root = s.shadowRoot!;
        if (!root.adoptedStyleSheets.includes(rule))
          root.adoptedStyleSheets = [...root.adoptedStyleSheets, rule];
        css.textContent = [...rule.cssRules].map((r) => r.cssText).join(' ');
      };
      select('dir', ['ltr', 'rtl'], 'ltr', (value) =>
        language.setDir(value as 'rtl'),
      );
      select('Accent side', ['inline-start', 'inline-end'], side, (value) => {
        side = value;
        draw();
      });
      range('Start corner radius', 0, 24, radius, (value) => {
        radius = value;
        draw();
      });
      draw();
    },
  },
);
