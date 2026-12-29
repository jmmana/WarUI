import { check } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F01',
  title: 'Every text comes from a keyed bundle',
  expected: 'With keys on, each text shows its message key.',
  code: 'grid.showMessageKeys = true;\napi.getMessageKeys();',
  controls: [
    check('keys', 'Show message keys', false),
    check('list', 'List all keys', false),
  ],
  grid: (values) => ({
    value: { width: 1234.5, opacity: 0.75, offset: -42 },
    showMessageKeys: values['keys'] === true,
  }),
  run: (_grid, api, log, values) => {
    if (values['list'] === true) log(api.getMessageKeys().join('\n'));
  },
});
