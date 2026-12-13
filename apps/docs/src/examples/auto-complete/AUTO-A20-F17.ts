import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F17',
  'Context-scoped suggestion providers',
  'suggestionContext picks which providers feed the empty-query sections.',
  [
    ['open-on-focus', true],
    ['suggestion-context', 'people'],
  ],
  {
    actions: [
      [
        'Switch to files',
        (f) => {
          f.suggestionContext = 'files';
          return 'files';
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.suggestionProviders = [
        {
          id: 'p',
          label: 'People',
          contexts: ['people'],
          items: () => [{ text: 'Ada', section: 'p' }],
        },
        {
          id: 'f',
          label: 'Files',
          contexts: ['files'],
          items: () => [{ text: 'notes.txt', section: 'f' }],
        },
      ];
    },
  },
);
