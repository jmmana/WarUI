import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A09-F01',
  'Rendering cost and frame budget',
  'Keeps the WarGridSystem within a documented frame budget during updates and interaction by batching work and avoiding layout thrashing, and shows timing in the example. Work yields to input.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Diagnostics', () => log(s.getDiagnostics()));
      button('Budget 0.01 ms', () => {
        s.renderBudget = 0.01;
        s.requestUpdate();
        void s.updateComplete.then(() => log(s.getDiagnostics()));
      });
      button('Budget 50 ms', () => {
        s.renderBudget = 50;
        s.requestUpdate();
        void s.updateComplete.then(() => log(s.getDiagnostics()));
      });
    },
    code: "button('Diagnostics', () => log(s.getDiagnostics()));\nbutton('Budget 0.01 ms', () => { s.renderBudget = 0.01; s.requestUpdate(); void s.updateComplete.then(() => log(s.getDiagnostics())); });\nbutton('Budget 50 ms', () => { s.renderBudget = 50; s.requestUpdate(); void s.updateComplete.then(() => log(s.getDiagnostics())); });",
  },
);
