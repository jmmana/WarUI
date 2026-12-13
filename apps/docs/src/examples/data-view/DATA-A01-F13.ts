import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { products, wait } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F13',
  title: 'Polling',
  expected:
    'Each poll refreshes rows in place. A slow request delays the next poll, and a hidden tab pauses polling.',
  controls: [
    choice('interval', 'Interval (ms)', '3000', ['0', '1000', '3000', '10000']),
    check('hidden', 'Pause when hidden', true),
    choice('latency', 'Mock latency (ms)', '200', ['0', '200', '5000']),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';
    let revision = 0;
    element.pollingInterval = Number(values.interval);
    element.pauseWhenHidden = values.hidden === true;
    element.onPoll = (count) => log(`Poll ${count}`);
    element.data = async ({ signal }) => {
      await wait(Number(values.latency), signal);
      return products(5, ++revision);
    };
    let paused = false;
    button('Pause / Resume', () => {
      paused = !paused;
      if (paused) element.pausePolling();
      else element.resumePolling();
      log(paused ? 'Polling paused' : 'Polling resumed');
    });
  },
});
