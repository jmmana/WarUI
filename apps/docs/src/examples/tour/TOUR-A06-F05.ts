import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F05',
  'Forms and inputs inside steps',
  'A step collects input, validates it and passes the result as data.',
  {
    setup: ({ s, show }) => {
      s.steps = [
        {
          id: 'about',
          title: 'About you',
          form: [
            { name: 'name', label: 'Name', required: true },
            {
              name: 'team',
              label: 'Team',
              type: 'select',
              options: ['Sales', 'Support'],
            },
          ],
        },
        { title: 'Thanks' },
      ];
      show();
    },
    code: "s.steps = [{ id: 'about', title: 'About you', form: [{ name: 'name', label: 'Name', required: true }, { name: 'team', label: 'Team', type: 'select', options: ['Sales', 'Support'] }] }, { title: 'Thanks' }];\nshow();",
  },
);
