import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F10',
  title: 'Polite live-region announcer',
  expected:
    'With a fast load only the result is announced. With a slow load Loading results is announced after the delay, then the outcome. Errors use an assertive alert.',
  controls: [
    choice('latency', 'Simulated latency', '1s', [
      '100ms',
      '1s',
      '4s',
      'error',
    ]),
    choice('announcer', 'announcer', 'built-in', ['built-in', 'custom', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    const wait =
      values.latency === '4s' ? 4000 : values.latency === '100ms' ? 100 : 1000;
    element.a11y = {
      label: 'Results',
      announceLoadingDelay: 500,
      announcer:
        values.announcer === 'custom'
          ? (message, politeness) => log(`${politeness}: ${message}`)
          : (values.announcer as 'built-in'),
    };
    element.dataProvider = {
      load: () =>
        new Promise((resolve, reject) =>
          setTimeout(
            () =>
              values.latency === 'error'
                ? reject(new Error('Failed'))
                : resolve({
                    items: Array.from({ length: 42 }, (_, id) => ({
                      id,
                      name: `Result ${id + 1}`,
                    })),
                  }),
            wait,
          ),
        ),
    };
  },
});
