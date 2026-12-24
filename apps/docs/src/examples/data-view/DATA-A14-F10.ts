import type { WarDataViewWarning } from '@warlockcode/warui/components/data-view/dev-warnings';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A14-F10',
  title: 'Configuration warnings',
  expected:
    'With loadDataViewWarnings() called, each mistake picked here gives one warning with its code, message and documentation link, in the panel and in the console. A suppressed code is left out, and with devMode off nothing is checked. An application that does not call it ships none of the checks.',
  controls: [
    choice('mistake', 'Mistake', 'none', [
      'none',
      'duplicate column id',
      'selection without key',
      'negative pageSize',
      'unknown option',
    ]),
    choice('suppress', 'Suppress', 'none', [
      'none',
      'WDV-W001',
      'WDV-W002',
      'WDV-W003',
      'WDV-W004',
    ]),
    check('devMode', 'devMode', true),
  ],
  setup(element, values) {
    element.style.blockSize = '12rem';
    element.keyField = 'id';
    element.data = [
      { id: 1, name: 'First' },
      { id: 2, name: 'Second' },
    ];
    element.devMode = Boolean(values.devMode);
    if (values.suppress !== 'none')
      element.suppressWarnings = [values.suppress as 'WDV-W001'];
    if (values.mistake === 'duplicate column id')
      element.columns = [{ field: 'name' }, { field: 'name' }];
    if (values.mistake === 'selection without key') {
      element.keyField = '';
      element.setAttribute('selection-mode', 'multiple');
    }
    if (values.mistake === 'negative pageSize') element.pageSize = -5;
    if (values.mistake === 'unknown option')
      Object.assign(element, { pageSzie: 10 });
    // Kept from the first draw: the panel may load after it.
    const sent: WarDataViewWarning[] = [];
    element.onWarning = (warning) => sent.push(warning);
    const target = element.parentElement!;
    // The panel and the checks load on this page only.
    void import('../../lib/data-view-warnings-panel.js').then(
      ({ renderWarnings }) => renderWarnings(target, element, sent),
    );
  },
});
