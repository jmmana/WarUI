import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F10',
  'Terminal and log panels',
  'A log pane that keeps growing stays scrollable under the terminal.',
  {
    attributes: [['orientation', 'vertical']],
    setup: ({ s, log, button, el }) => {
      const logs = el('pre', '', { 'data-title': 'Log' });
      s.replaceChildren(
        el('pre', '$ npm start', { 'data-title': 'Terminal' }),
        logs,
      );
      let n = 0;
      button('Add lines', () => {
        for (let i = 0; i < 15; i++) logs.textContent += `request ${++n} ok\n`;
        log(`${n} lines`);
      });
      button('Bigger log', () => {
        s.setSizes(['30%', '70%']);
      });
    },
    code: "const logs = el('pre', '', { 'data-title': 'Log' });\ns.replaceChildren(el('pre', '$ npm start', { 'data-title': 'Terminal' }), logs);\nlet n = 0;\nbutton('Add lines', () => { for (let i = 0; i < 15; i++) logs.textContent += `request ${++n} ok\\n`; log(`${n} lines`); });\nbutton('Bigger log', () => { s.setSizes(['30%', '70%']); });",
  },
);
