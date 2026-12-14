import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F12',
  title: 'Focus, selection and scroll preservation across layouts',
  expected:
    'After each switch the focused item keeps focus and is visible, the selection is unchanged and the new layout is announced.',
  controls: [
    check('preserve', 'Preserve focus', true),
    choice('anchor', 'Scroll anchor', 'focused', [
      'focused',
      'first-visible',
      'top',
    ]),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['layout-switcher', true],
    ['scroll-anchor', String(values.anchor ?? 'focused')],
    ...(values.preserve === false ? [] : ([['preserve-focus', true]] as const)),
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.layoutSwitcher = true;
    element.layoutModes = ['list', 'grid', 'compact'];
    element.preserveFocus = values.preserve !== false;
    element.scrollAnchor = (values.anchor ?? 'focused') as
      'focused' | 'first-visible' | 'top';
    element.data = products(60);
    element.selectedKeys = [10, 11, 12];
  },
});
