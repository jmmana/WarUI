import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F11',
  title: 'Conditional per-item templates via template selector',
  expected:
    'Each type renders with its own template. An unknown type uses the fallback template key.',
  controls: [
    check('selector', 'Enable selector', true),
    check('unknown', 'Add an item of an unknown type', false),
  ],
  attributes: () => [
    ['layout', 'list'],
    ['fallback-template-key', 'event'],
  ],
  setup(element, values) {
    element.templates = {
      comment: (item) => html`<strong>Comment</strong> ${String(item.title)}`,
      upload: (item) => html`<strong>Upload</strong> ${String(item.title)}`,
      event: (item) => html`<em>Event</em> ${String(item.title)}`,
    };
    if (values.selector !== false)
      element.templateSelector = (item) => String(item.type);
    const types = ['comment', 'upload', 'event'];
    element.data = [
      ...Array.from({ length: 6 }, (_, id) => ({
        id,
        type: types[id % 3],
        title: `Entry ${id + 1}`,
      })),
      ...(values.unknown ? [{ id: 99, type: 'ad', title: 'Sponsored' }] : []),
    ];
  },
});
