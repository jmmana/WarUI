import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F03',
  title: 'Simple and jump-to pager variants',
  expected:
    'Typing a page number and pressing Enter navigates there. Out-of-range input shows an inline error. The simple variant shows only two buttons and a label.',
  controls: [
    choice('variant', 'Variant', 'jumpTo', ['numbered', 'simple', 'jumpTo']),
    choice('commit', 'Jump commit', 'enter', ['enter', 'blur']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.paging = {
      pageSize: 50,
      variant: values.variant as 'numbered' | 'simple' | 'jumpTo',
      jumpToCommit: values.commit as 'enter' | 'blur',
      responsiveVariant: { below: 420, variant: 'simple' },
    };
    element.data = Array.from({ length: 100000 }, (_, id) => ({
      id,
      name: `Record ${id + 1}`,
    }));
  },
});
