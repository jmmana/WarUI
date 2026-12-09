import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F06',
  'Push vs Replace History Policy',
  'history-mode chooses whether each step adds a history entry.',
  {
    setup: ({ s, log, button }) => {
      const home = location.href;
      button('Restore the page URL', () =>
        history.replaceState(null, '', home),
      );
      s.urlSync = 'query';
      for (const mode of ['replace', 'push'] as const)
        button(mode, async () => {
          s.historyMode = mode;
          const before = history.length;
          await s.next();
          log(`${mode}: history grew by ${history.length - before}`);
        });
    },
    code: "const home = location.href;\nbutton('Restore the page URL', () => history.replaceState(null, '', home));\ns.urlSync = 'query';\nfor (const mode of ['replace', 'push'] as const) button(mode, async () => { s.historyMode = mode; const before = history.length; await s.next(); log(`${mode}: history grew by ${history.length - before}`); });",
  },
);
