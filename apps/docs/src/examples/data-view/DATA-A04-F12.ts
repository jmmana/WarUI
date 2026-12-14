import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F12',
  title: 'Tag facet with any/all matching',
  expected:
    'In any mode selecting tags widens the results, in all mode it narrows them. Type-ahead finds tags that are not visible.',
  controls: [
    choice('mode', 'matchMode', 'any', ['any', 'all']),
    check('toggle', 'allowMatchModeToggle', true),
    check('typeahead', 'typeahead', true),
    choice('visible', 'maxVisibleTags', '15', ['5', '15', '30']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    void values;
    element.fieldMap = { title: 'name', subtitle: 'tags' };
    const tags = Array.from({ length: 30 }, (_, i) => `tag-${i}`);
    element.facets = [
      {
        field: 'tags',
        label: 'Tags',
        type: 'tag',
        matchMode: String(values.mode ?? 'any') as 'any',
        allowMatchModeToggle: values.toggle !== false,
        typeahead: values.typeahead !== false,
        maxVisibleTags: Number(values.visible ?? 15),
      },
    ];
    element.data = Array.from({ length: 200 }, (_, id) => ({
      id,
      name: `Recipe ${id}`,
      tags: Array.from(
        { length: (id % 5) + 1 },
        (_, k) => tags[(id * 7 + k * 11) % 30],
      ),
    }));
  },
});
