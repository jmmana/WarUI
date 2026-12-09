import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F04',
  'Empty detection',
  'isEmpty and min-length tell whether there is enough ink.',
  {
    attributes: [['min-length', '150']],
    setup: ({ s, log, button }) => {
      button('Check', () =>
        log(
          `empty ${s.isEmpty()}, length ${s.inkLength}, ${s.validationText || 'enough'}`,
        ),
      );
      button('Small mark', () => {
        s.addStroke([
          [10, 10],
          [40, 10],
        ]);
      });
    },
    code: "button('Check', () => log(`empty ${s.isEmpty()}, length ${s.inkLength}, ${s.validationText || 'enough'}`));\nbutton('Small mark', () => { s.addStroke([[10, 10], [40, 10]]); });",
  },
);
