import { html } from 'lit';
import { choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F07',
  title: 'Load an async promise',
  expected:
    'A simulated request shows loading then 30 products. Reload replaces the promise; results from superseded requests are discarded.',
  controls: [
    {
      name: 'latency',
      label: 'Latency (milliseconds)',
      type: 'number',
      default: 1500,
      min: 0,
      max: 5000,
    },
    choice('loading', 'Loading UI', 'skeleton', [
      'skeleton',
      'spinner',
      'custom',
    ]),
  ],
  setup(list, values, log, button) {
    list.itemKey = 'id';
    list.textField = 'name';
    list.loadingTemplate =
      values.loading === 'skeleton'
        ? html`<p role="status">Loading products… ░░░ ░░░ ░░░</p>`
        : values.loading === 'spinner'
          ? html`<p role="status">◌ Loading products…</p>`
          : html`<p role="status">Loading: preparing your product catalog.</p>`;
    list.addEventListener('dataStateChange', () =>
      log(`State: ${list.dataState}`),
    );
    const reload = () => {
      list.dataSource = new Promise<unknown[]>((resolve) =>
        setTimeout(
          () =>
            resolve(
              Array.from({ length: 30 }, (_, id) => ({
                id,
                name: `Product ${id + 1}`,
              })),
            ),
          Number(values.latency),
        ),
      );
    };
    button('Reload', reload);
    reload();
  },
});
