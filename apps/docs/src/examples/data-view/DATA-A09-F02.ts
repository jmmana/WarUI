import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F02',
  title: 'Accessible names and descriptions',
  expected:
    'The container is named by labelledBy, label or the localized default. Items are named from itemLabelField or itemLabel with an Item N fallback. Control names come from the messages map.',
  controls: [
    choice('label', 'a11y.label', 'Contacts', ['Contacts', '']),
    choice('field', 'itemLabelField', 'name', ['name', 'email']),
    choice('language', 'language', 'en', ['en', 'de']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.keyField = 'id';
    element.a11y = {
      label: values.label || undefined,
      itemLabelField: values.field,
      messages: values.language === 'de' ? { 'Data view': 'Datenansicht' } : {},
    };
    element.data = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: id === 3 ? '' : `Contact ${id + 1}`,
      email: `c${id + 1}@example.com`,
    }));
    log(`issues: ${element.getA11yIssues().length}`);
  },
});
