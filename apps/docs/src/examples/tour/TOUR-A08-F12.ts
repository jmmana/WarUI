import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F12',
  'Token export and strict style policies',
  'exportTokens() lists the tokens as CSS text; no style attribute is rendered.',
  {
    setup: ({ s, stage, el, button }) => {
      const out = el('pre');
      stage.append(out);
      button('Export tokens', () => {
        out.textContent = s.exportTokens();
      });
    },
    code: 'const css = tour.exportTokens();',
  },
);
