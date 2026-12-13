import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F24',
  'Stable live updates while the list is open',
  'trackBy keeps the highlighted agent when entries are added in front of it.',
  [],
  {
    setup: (f) => {
      type Agent = { id: number; name: string };
      f.textField = 'name';
      f.trackBy = (i) => (i as Agent).id;
      f.options = [
        { id: 1, name: 'Ada' },
        { id: 2, name: 'Grace' },
        { id: 3, name: 'Linus' },
      ];
    },
    actions: [
      [
        'Two agents come online',
        (f) => {
          f.options = [
            { id: 10, name: 'Zed' },
            { id: 11, name: 'Yan' },
            ...f.options,
          ];
          return {
            active: (f.activeItem as { name?: string } | undefined)?.name,
          };
        },
      ],
    ],
  },
);
