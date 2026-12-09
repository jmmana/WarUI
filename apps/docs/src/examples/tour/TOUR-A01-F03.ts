import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F03',
  'Step without a target',
  'A step without a target is centred, with the same controls.',
  {
    setup: ({ s, log, button, show }) => {
      s.steps = [
        {
          title: 'Welcome',
          text: 'No target: the card sits in the middle.',
          target: null,
        },
        ...s.steps,
      ];
      show();
      button('Where is the card?', () =>
        log(
          `placement ${s.getGeometry().side}, holes ${s.getGeometry().holes.length}`,
        ),
      );
    },
    code: "s.steps = [{ title: 'Welcome', text: 'No target: the card sits in the middle.', target: null }, ...s.steps];\nshow();\nbutton('Where is the card?', () => log(`placement ${s.getGeometry().side}, holes ${s.getGeometry().holes.length}`));",
  },
);
