import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F04',
  'Dashboard with adjustable tiles',
  'Nested splitters make tiles whose sizes the reader chooses.',
  {
    attributes: [['orientation', 'vertical']],
    setup: ({ s, button, el, make }) => {
      const row = (a: string, b: string) => {
        const inner = make({ label: `${a} and ${b}` });
        inner.replaceChildren(
          el('div', a, { 'data-title': a }),
          el('div', b, { 'data-title': b }),
        );
        return inner;
      };
      s.orientation = 'vertical';
      const top = row('Sales', 'Visits');
      const bottom = row('Orders', 'Support');
      s.replaceChildren(top, bottom);
      button('Widen Sales', () => {
        top.nudge(0, 80);
      });
      button('Taller top row', () => {
        s.nudge(0, 40);
      });
    },
    code: "const row = (a: string, b: string) => { const inner = make({ label: `${a} and ${b}` }); inner.replaceChildren(el('div', a, { 'data-title': a }), el('div', b, { 'data-title': b })); return inner; };\ns.orientation = 'vertical';\nconst top = row('Sales', 'Visits');\nconst bottom = row('Orders', 'Support');\ns.replaceChildren(top, bottom);\nbutton('Widen Sales', () => { top.nudge(0, 80); });\nbutton('Taller top row', () => { s.nudge(0, 40); });",
  },
);
