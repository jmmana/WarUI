import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A10-F01',
  'Plain JavaScript usage',
  'A plain custom element with properties, events and methods; several can share a page.',
  {
    setup: ({ s, stage, log, button, make, show }) => {
      const second = make();
      show();
      button('Second instance', () =>
        log(
          `${stage.querySelectorAll('war-tour').length} elements, independent: ${second !== s}`,
        ),
      );
    },
    code: "const second = make();\nshow();\nbutton('Second instance', () => log(`${stage.querySelectorAll('war-tour').length} elements, independent: ${second !== s}`));",
  },
);
