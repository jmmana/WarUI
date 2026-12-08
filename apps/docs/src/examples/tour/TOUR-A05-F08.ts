import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F08',
  'Sandbox and demo data',
  'Practice mode shows a banner and asks the host to load and reset demo data.',
  {
    setup: ({ s, stage, el, show }) => {
      const list = el('p', 'Orders: real data');
      stage.append(list);
      s.sandbox = { orders: 'demo orders' };
      s.addEventListener('war-sandbox', (event) => {
        const { active, data } = (
          event as CustomEvent<{ active: boolean; data: { orders: string } }>
        ).detail;
        list.textContent = `Orders: ${active ? data.orders : 'real data'}`;
      });
      show();
    },
    code: "const list = el('p', 'Orders: real data');\nstage.append(list);\ns.sandbox = { orders: 'demo orders' };\ns.addEventListener('war-sandbox', (event) => { const { active, data } = (event as CustomEvent<{ active: boolean; data: { orders: string } }>).detail; list.textContent = `Orders: ${active ? data.orders : 'real data'}`; });\nshow();",
  },
);
