import { choice, check } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F02',
  title: 'Field accessors and item mapping',
  expected:
    'Nested paths and function accessors display the same user data. Missing fields render empty text, and labels are escaped.',
  controls: [
    choice('mode', 'Accessor mode', 'path', ['path', 'function']),
    choice('field', 'Text field', 'displayName', [
      'displayName',
      'email',
      'role',
      'missing',
    ]),
    check('description', 'Show description line', true),
  ],
  setup(list, values) {
    list.items = ['Ada', 'Grace', 'Linus'].map((name, index) => ({
      profile: {
        displayName: name,
        email: `${name.toLowerCase()}@example.test`,
        role: index ? 'Contributor' : 'Maintainer',
      },
      meta: { id: index },
    }));
    list.itemKey = 'meta.id';
    list.valueField = 'meta.id';
    list.textField =
      values.mode === 'path'
        ? `profile.${values.field}`
        : (item, index) =>
            `${index + 1}. ${(item as { profile: Record<string, string> }).profile[String(values.field)] ?? ''}`;
    list.descriptionField = values.description ? 'profile.email' : '';
  },
});
