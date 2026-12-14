import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F13',
  title: 'Alphabetical index jump bar',
  expected:
    'Letters with a matching group jump to it and expand it. Letters without a match are disabled.',
  controls: [check('expands', 'Jump expands the group', true)],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'city' };
    element.groupBy = (item) => String(item.name).charAt(0);
    element.groupOptions = {
      groupSort: 'asc',
      indexBar: { alphabet: [...'ABCDEFGHIJ'] },
      indexJumpExpands: values.expands !== false,
    };
    const names = ['Ana', 'Bruno', 'Carla', 'Dario', 'Elena', 'Fabio', 'Hugo'];
    element.data = Array.from({ length: 28 }, (_, id) => ({
      id,
      name: `${names[id % names.length]} ${id}`,
      city: ['Lima', 'Quito'][id % 2],
    }));
  },
});
