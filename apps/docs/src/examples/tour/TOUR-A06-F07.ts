import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F07',
  'Logo, branding and step icons',
  'A logo in the header and an icon per step, with alternative text.',
  {
    setup: ({ s, show }) => {
      s.logo =
        'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22%3E%3Crect width=%2224%22 height=%2224%22 rx=%226%22 fill=%22teal%22/%3E%3C/svg%3E';
      s.logoAlt = 'Acme';
      s.steps = s.steps.map((step, i) => ({
        ...step,
        icon: ['🔍', '💾', '👤'][i],
      }));
      show();
    },
    code: "s.logo = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22%3E%3Crect width=%2224%22 height=%2224%22 rx=%226%22 fill=%22teal%22/%3E%3C/svg%3E';\ns.logoAlt = 'Acme';\ns.steps = s.steps.map((step, i) => ({ ...step, icon: ['\ud83d\udd0d', '\ud83d\udcbe', '\ud83d\udc64'][i] }));\nshow();",
  },
);
