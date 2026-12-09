import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F03',
  'Inline-Vertical Layout (Content Under Each Step)',
  'inline-content puts each panel under its header.',
  {
    attributes: [
      ['orientation', 'vertical'],
      ['inline-content', true],
    ],
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('Where is the panel?', () =>
        log(
          s.shadowRoot!.querySelector('[data-panel]')!.parentElement!.tagName,
        ),
      );
    },
    code: "button('Next', () => s.next());\nbutton('Where is the panel?', () => log(s.shadowRoot!.querySelector('[data-panel]')!.parentElement!.tagName));",
  },
);
