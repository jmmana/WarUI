import { dataviewExample } from '../../lib/data-view-example.js';
import { choice, check } from '../../lib/element-example.js';
import { products, wait } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F03',
  title: 'Promise binding and lifecycle',
  expected:
    'Load starts in idle; loading, loaded, empty and error transitions appear in the event log.',
  controls: [
    check('auto', 'Auto load'),
    choice('latency', 'Latency (ms)', '500', ['0', '500', '1500', '5000']),
    choice('outcome', 'Outcome', 'rows', ['rows', 'empty', 'error']),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';

    element.autoLoad = Boolean(values.auto);
    const events: string[] = [];
    element.onLoadStateChange = ({ previous, current, reason }) => {
      events.push(
        `${new Date().toISOString()}: ${previous} → ${current} (${reason})`,
      );
      log(events.join('\n'));
    };
    element.data = async ({ signal }) => {
      await wait(Number(values.latency), signal);
      if (values.outcome === 'error') throw new Error('Mock failure');
      return products(values.outcome === 'empty' ? 0 : 10);
    };
    button('load()', () => {
      void element.load();
    });
    if (!values.auto) log('idle → loading → loaded / empty / error');
  },
});
