import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F01',
  'Declarative Step Markup',
  'Child elements with data-label become steps and their panels.',
  {
    setup: ({ s, log, button, el }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      s.steps = [];
      s.append(
        ...['Plan', 'Build', 'Ship'].map((name) =>
          el('div', `${name} panel`, {
            'data-id': name.toLowerCase(),
            'data-label': name,
          }),
        ),
      );
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        at();
      });
      button('Back', async () => {
        await s.back();
        await s.updateComplete;
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\ns.steps = [];\ns.append(...['Plan', 'Build', 'Ship'].map((name) => el('div', `${name} panel`, { 'data-id': name.toLowerCase(), 'data-label': name })));\nbutton('Next', async () => { await s.next(); await s.updateComplete; at(); });\nbutton('Back', async () => { await s.back(); await s.updateComplete; at(); });",
  },
);
