import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F18',
  title: 'Safe-by-default template output',
  expected:
    'By default payloads show as text. HTML mode keeps formatting but strips scripts and event handlers.',
  controls: [
    check('html', 'Render description as HTML through the sanitizer', false),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.itemTemplate = (item, _index, ctx) =>
      values.html ? ctx.html(item.body) : String(item.body);
    element.data = [
      { id: 1, body: '<script>alert(1)</script><em>Hello</em>' },
      {
        id: 2,
        body: '<img src=x onerror=alert(1)><a href="javascript:alert(1)">link</a>',
      },
    ];
  },
});
