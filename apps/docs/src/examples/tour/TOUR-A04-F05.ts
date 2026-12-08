import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F05',
  'Contextual help launcher',
  'A help button lists the tours of the current page, with completion marks.',
  {
    setup: ({ s }) => {
      s.launcher = true;
      s.page = 'home';
      s.tours = {
        intro: {
          title: 'Introduction',
          page: 'home',
          steps: [{ title: 'Hello' }],
        },
        save: { title: 'Saving', page: 'home', steps: s.steps.slice(1, 2) },
        other: {
          title: 'Other page tour',
          page: 'reports',
          steps: [{ title: 'No' }],
        },
      };
    },
    code: "s.launcher = true;\ns.page = 'home';\ns.tours = { intro: { title: 'Introduction', page: 'home', steps: [{ title: 'Hello' }] }, save: { title: 'Saving', page: 'home', steps: s.steps.slice(1, 2) }, other: { title: 'Other page tour', page: 'reports', steps: [{ title: 'No' }] } };",
  },
);
