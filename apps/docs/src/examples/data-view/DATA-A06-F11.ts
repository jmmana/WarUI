import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F11',
  title: 'Dynamic measured item heights',
  expected:
    'Heights start from an estimate and are corrected after measuring. A photo arrives late in one comment of five and a narrower list wraps the text again, with no visible jump. The readout shows the last height measured beside the estimate.',
  controls: [
    choice('estimate', 'Estimated size', '48', ['24', '48', '96']),
    choice('width', 'Container width', '100%', ['100%', '480px', '280px']),
    choice('delay', 'Photo delay (ms)', '1000', ['0', '1000', '4000']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    const photo =
      'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="160" height="90"%3E%3Crect width="160" height="90" fill="gray"/%3E%3C/svg%3E';
    element.style.display = 'block';
    element.style.inlineSize = String(values.width);
    element.itemTemplate = (item) =>
      html`<strong>${String(item.name)}</strong>
        <p>${String(item.text)}</p>
        ${item.photo ? html`<img src=${String(item.photo)} alt="" width="160" height="90" />` : ''}`;
    element.addEventListener('war-item-measured', (event) => {
      const { height } = (event as CustomEvent<{ height: number }>).detail;
      log(`measured ${Math.round(height)} px, estimated ${values.estimate} px`);
    });
    element.keyField = 'id';
    element.virtualization = {
      enabled: true,
      itemSize: 'dynamic',
      estimatedItemSize: Number(values.estimate),
      overscan: 4,
    };
    const comments = Array.from({ length: 50000 }, (_, id) => ({
      id,
      name: `Comment ${id + 1}`,
      text: 'word '.repeat(5 + ((id * 37) % 60)),
    }));
    element.data = comments;
    setTimeout(() => {
      element.data = comments.map((comment) => (comment.id % 5 ? comment : { ...comment, photo }));
    }, Number(values.delay));
  },
});
