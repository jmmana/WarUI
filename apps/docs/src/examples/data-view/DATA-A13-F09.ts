import { dataviewExample } from '../../lib/data-view-example.js';
import { auditDependencies } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F09',
  title: 'Zero-Dependency Default Build',
  expected:
    'The core declares no runtime dependencies; adapters list their framework as a peer.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    button('Audit core', () =>
      log(JSON.stringify(auditDependencies({ dependencies: {} }, 'core'))),
    );
    button('Audit react adapter', () =>
      log(
        JSON.stringify(
          auditDependencies({ peerDependencies: { react: '*' } }, 'adapter', 'react'),
        ),
      ),
    );
    void element;
  },
});
