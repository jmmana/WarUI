import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F10',
  'Render props and scoped slot state context',
  'Templates receive index, status, values, active, count and actions.',
  {
    setup: ({ s, button, el }) => {
      s.panelTemplate = (context) =>
        el(
          'pre',
          JSON.stringify({
            index: context.index,
            status: context.status,
            active: context.active,
            count: context.count,
          }),
        );
      button('Next', () => s.next());
    },
    code: "s.panelTemplate = (context) => el('pre', JSON.stringify({ index: context.index, status: context.status, active: context.active, count: context.count }));\nbutton('Next', () => s.next());",
  },
);
