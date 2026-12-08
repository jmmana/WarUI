import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F11',
  'Scoped theming and inheritance',
  'A theme applied to one region reaches only the elements inside it.',
  {
    setup: ({ s, stage, log, button, el, make }) => {
      const dark = el('div', '', { 'data-war-theme': 'dark' });
      stage.append(dark);
      const inner = make();
      dark.append(inner);
      button('Compare themes', () =>
        log(`outside: ${s.resolvedTheme}, inside: ${inner.resolvedTheme}`),
      );
    },
    code: "const dark = el('div', '', { 'data-war-theme': 'dark' });\nstage.append(dark);\nconst inner = make();\ndark.append(inner);\nbutton('Compare themes', () => log(`outside: ${s.resolvedTheme}, inside: ${inner.resolvedTheme}`));",
  },
);
