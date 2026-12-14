import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F14',
  title: 'Search match highlighting',
  expected:
    'Matches are wrapped in mark elements. Multiple terms are highlighted independently and only text nodes change.',
  controls: [
    check('caseSensitive', 'Case sensitive', false),
    check('diacritics', 'Ignore diacritics', true),
    choice('fields', 'Fields', 'title', ['title', 'title+description']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'title', description: 'description' };
    element.highlight = {
      caseSensitive: values.caseSensitive === true,
      ignoreDiacritics: values.diacritics !== false,
      fields:
        values.fields === 'title+description'
          ? ['title', 'description']
          : ['title'],
    };
    element.searchText = 'cafe';
    element.data = [
      { id: 1, title: 'Café central', description: 'Best cafe in town' },
      { id: 2, title: 'Tea house', description: 'No coffee here' },
      { id: 3, title: 'CAFE bar', description: 'Open late' },
    ];
  },
});
