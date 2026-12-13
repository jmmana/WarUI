import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F03',
  title: 'Per-instance message overrides and missing-key fallback',
  expected:
    'Instance messages win over the pack. Untranslated keys fall back by missingMessageStrategy and fire war-missing-message once per key and locale.',
  controls: [
    choice('strategy', 'missingMessageStrategy', 'fallback', [
      'fallback',
      'key',
      'empty-with-warning',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.locale = 'pl';
    element.messages = { 'pager.next': 'Dalej (override)' };
    element.a11y = {
      label: 'Catalog',
      announcer: 'off',
      missingMessageStrategy: values.strategy as 'key',
    };
    element.data = [{ id: 1, name: 'One' }];
    element.addEventListener('war-missing-message', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Read pager.next and pager.last', () =>
      log(
        `${element.getMessage('pager.next')} / ${element.getMessage('pager.last')}`,
      ),
    );
  },
});
