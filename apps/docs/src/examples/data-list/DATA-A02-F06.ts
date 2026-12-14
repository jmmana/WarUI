import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { html } from 'lit';

const people = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Contact ${i + 1}`,
    email: `contact${i + 1}@example.test`,
  }));
void html;

export default datalistExample({
  id: 'DATA-A02-F06',
  title: 'Error template with retry',
  expected:
    'Retry clears the error and raises the retry event. Placement controls whether rows stay visible.',
  controls: [
    choice('placement', 'Placement', 'replace', [
      'replace',
      'inline',
      'banner',
    ]),
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(3);
    list.errorPlacement = values.placement as 'replace' | 'inline' | 'banner';
    list.error = new Error('Could not reach the server');
    list.addEventListener('retry', () => {
      log('retry requested');
      list.error = undefined;
    });
  },
});
