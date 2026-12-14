import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F18',
  'Opt-in feature plugins',
  'plugins adds behaviour in a fixed order; a plugin can rewrite the query.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
      f.plugins = [
        { name: 'upper', queryMiddleware: (q, next) => next(q.toUpperCase()) },
      ];
    },
  },
);
