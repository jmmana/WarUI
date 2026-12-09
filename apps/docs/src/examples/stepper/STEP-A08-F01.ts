import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F01',
  'Semantic ordered-list structure with accessible name',
  'Headers are an ordered list named by label.',
  {
    setup: ({ s, log, button }) => {
      button('Read', () => {
        const list = s.shadowRoot!.querySelector('ol')!;
        log(
          `<${list.tagName.toLowerCase()}> "${list.getAttribute('aria-label')}", ${list.children.length} items`,
        );
      });
    },
    code: "button('Read', () => { const list = s.shadowRoot!.querySelector('ol')!; log(`<${list.tagName.toLowerCase()}> \"${list.getAttribute('aria-label')}\", ${list.children.length} items`); });",
  },
);
