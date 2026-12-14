import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F09',
  title: 'Locale-aware sorting with Intl.Collator',
  expected:
    'Names sort by the locale collation, so Swedish puts a-ring after z and German folds umlauts. Empty values go where nullsPosition says, in both directions.',
  controls: [
    choice('locale', 'locale', 'sv', ['en', 'sv', 'de', 'tr']),
    choice('nulls', 'nullsPosition', 'last', ['first', 'last']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['locale', String(values.locale)],
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.sortOptions = [{ field: 'name', label: 'Name' }];
    element.collation = { nullsPosition: values.nulls as 'first' };
    element.data = ['Zebra', 'Äpfel', 'Åsa', 'Apfel', 'Öl', null, 'Zoo'].map(
      (name, id) => ({ id, name }),
    );
    button('Sort ascending', () => {
      element.setSort({ field: 'name', direction: 'asc' }, 'user');
      log(
        element
          .visibleKeys()
          .map((key) =>
            String((element.getItemByKey(key) as { name?: string }).name),
          )
          .join(', '),
      );
    });
  },
});
