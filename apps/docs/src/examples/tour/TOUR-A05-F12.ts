import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F12',
  'Role-based onboarding paths',
  'The role chosen at the start picks the checklist and tour, and can be switched.',
  {
    setup: ({ s, button }) => {
      s.register('writer', { steps: [{ title: 'Writer tour' }] });
      s.register('admin', { steps: [{ title: 'Admin tour' }] });
      s.paths = [
        {
          id: 'writer',
          label: 'I write',
          tour: 'writer',
          checklist: [{ id: 'draft', label: 'Create a draft' }],
        },
        {
          id: 'admin',
          label: 'I administer',
          tour: 'admin',
          checklist: [{ id: 'users', label: 'Add users' }],
        },
      ];
      button('Switch role', () => s.stop());
    },
    code: "s.register('writer', { steps: [{ title: 'Writer tour' }] });\ns.register('admin', { steps: [{ title: 'Admin tour' }] });\ns.paths = [{ id: 'writer', label: 'I write', tour: 'writer', checklist: [{ id: 'draft', label: 'Create a draft' }] }, { id: 'admin', label: 'I administer', tour: 'admin', checklist: [{ id: 'users', label: 'Add users' }] }];\nbutton('Switch role', () => s.stop());",
  },
);
