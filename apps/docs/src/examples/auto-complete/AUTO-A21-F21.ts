import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F21',
  'Plugin ordering, priority and conflicts',
  'after/before/requires/conflicts resolve deterministically and report bad combinations.',
  [],
  {
    actions: [['Plugin errors', async (f) => await f.getPluginErrors()]],
    setup: (f) => {
      f.options = ['One', 'Two'];
      f.use({ name: 'b', after: ['a'] })
        .use({ name: 'a' })
        .use({ name: 'c', requires: ['zzz'] });
    },
  },
);
