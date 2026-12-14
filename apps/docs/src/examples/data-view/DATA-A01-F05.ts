import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';
import { products, wait } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F05',
  title: 'Error handling and manual retry',
  expected:
    'Failures show a normalized error and Retry. Retained rows remain visible on a failed refresh.',
  controls: [check('keep', 'Keep data on error', true)],
  setup(element, values, log, button) {
    element.keyField = 'id';

    let outcome = '500';
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Mock response');
    for (const value of [
      '500',
      '404',
      'timeout',
      'network failure',
      'success',
    ]) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.append(option);
    }
    select.addEventListener('change', () => {
      outcome = select.value;
    });
    element.after(select);
    element.keepDataOnError = Boolean(values.keep);
    element.onError = (error) =>
      log(
        `${error.message}; status ${error.status ?? 'none'}; retryable ${error.retryable}`,
      );
    element.data = async ({ signal }) => {
      await wait(300, signal);
      if (outcome !== 'success')
        throw {
          message: `Mock ${outcome}`,
          ...(Number(outcome) ? { status: Number(outcome) } : {}),
        };
      return products(10);
    };
    button('retry()', () => {
      void element.retry();
    });
    button('refresh()', () => {
      void element.refresh();
    });
  },
});
