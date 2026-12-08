import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F08',
  'Advance on user action',
  'The tour moves on when the user types enough in the field.',
  {
    setup: ({ s, stage, show }) => {
      const field = stage.querySelector('[data-part="search"]')!;
      s.steps = [
        {
          title: 'Type three letters',
          target: field,
          interactive: true,
          advanceWhen: { minLength: 3 },
          hint: 'Type at least 3 letters',
        },
        { title: 'Nice' },
      ];
      show();
    },
    code: "const field = stage.querySelector('[data-part=\"search\"]')!;\ns.steps = [{ title: 'Type three letters', target: field, interactive: true, advanceWhen: { minLength: 3 }, hint: 'Type at least 3 letters' }, { title: 'Nice' }];\nshow();",
  },
);
