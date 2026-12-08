import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F12',
  'Visual regression and diagnostics',
  'A gallery of reference states and the timing panel.',
  {
    attributes: [
      ['inline', true],
      ['content', 'Default'],
    ],
    setup: ({ pop, stage, log, button }) => {
      for (const severity of ['info', 'danger'] as const) {
        const state = pop.cloneNode(false) as typeof pop;
        state.severity = severity;
        state.content = severity;
        stage.append(state);
      }
      button('diagnostics()', () => log(JSON.stringify(pop.diagnostics())));
    },
    code: "for (const severity of ['info', 'danger'] as const) {\n  const state = pop.cloneNode(false) as typeof pop;\n  state.severity = severity;\n  state.content = severity;\n  stage.append(state);\n}\nbutton('diagnostics()', () => log(JSON.stringify(pop.diagnostics())));",
  },
);
