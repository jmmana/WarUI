import { dataviewExample } from '../../lib/data-view-example.js';
import { choice, check } from '../../lib/element-example.js';
import { products, wait } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F06',
  title: 'Refresh without blanking',
  expected:
    'Refresh keeps rows, selection, focus and scroll; reload uses the loading template.',
  controls: [
    choice('latency', 'Latency (ms)', '500', ['0', '500', '1500', '5000']),
    check('scroll', 'Preserve scroll', true),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';

    let revision = 0;
    element.preserveScroll = Boolean(values.scroll);
    element.data = async ({ signal }) => {
      await wait(Number(values.latency), signal);
      return products(30, ++revision);
    };
    element.onDataChange = () => {
      element.selectedKeys = [15];
      log(`${element.loadState}, revision ${revision}`);
    };
    button('Read middle ticket', () => {
      const row =
        element.shadowRoot?.querySelectorAll<HTMLElement>('[tabindex]')[14];
      row?.focus();
      row?.scrollIntoView({ block: 'center' });
    });
    button('refresh()', () => {
      void element.refresh();
    });
    button('reload()', () => {
      void element.reload();
    });
  },
});
