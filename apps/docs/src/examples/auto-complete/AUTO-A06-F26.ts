import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { autoCompleteFlattenGroups } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A06-F26',
  'Server-side grouped results',
  'groupsResponseMapper flattens a grouped server response so groupBy can build the headers.',
  [
    ['debounce', 0],
    ['groupBy', 'group'],
    ['textField', 'name'],
    ['valueField', 'name'],
  ],
  {
    setup: (f) => {
      f.groupsResponseMapper = (groups) => autoCompleteFlattenGroups(groups);
      f.dataSource = () =>
        Promise.resolve({
          items: [
            { key: 'Fruit', items: [{ name: 'Apple' }, { name: 'Pear' }] },
            { key: 'Vegetable', items: [{ name: 'Carrot' }] },
          ],
          total: 3,
          nextCursor: null,
        });
    },
  },
);
