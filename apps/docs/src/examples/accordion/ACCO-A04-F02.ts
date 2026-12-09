import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F02',
  title: 'Configurable transition duration',
  expected: 'The duration attribute sets the transition time in milliseconds.',
  controls: [
    choice('duration', 'duration (ms)', '400', ['100', '200', '400', '800']),
  ],
  attributes: (v) => [['duration', String(v.duration)]],
});
