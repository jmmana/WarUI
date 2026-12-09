import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F09',
  'Connector Styles',
  'Connectors can be solid, dashed or none.',
  {
    setup: ({ s, button }) => {
      for (const style of ['solid', 'dashed', 'none'] as const)
        button(style, () => {
          s.connector = style;
        });
      button('Next', () => s.next());
    },
    code: "for (const style of ['solid', 'dashed', 'none'] as const) button(style, () => { s.connector = style; });\nbutton('Next', () => s.next());",
  },
);
