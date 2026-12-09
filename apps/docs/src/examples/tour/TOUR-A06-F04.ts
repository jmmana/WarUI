import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F04',
  'Custom action buttons',
  'Extra buttons on a step raise events with their id.',
  {
    setup: ({ s, show }) => {
      s.steps = [
        {
          id: 'media',
          title: 'Extra actions',
          actions: [
            { id: 'settings', label: 'Open settings' },
            { id: 'video', label: 'Watch video' },
          ],
        },
      ];
      show();
    },
    code: "s.steps = [{ id: 'media', title: 'Extra actions', actions: [{ id: 'settings', label: 'Open settings' }, { id: 'video', label: 'Watch video' }] }];\nshow();",
  },
);
