import { check } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F20',
  title: 'Isolated bidirectional values',
  expected: 'Each value keeps its own direction; hidden controls can be shown.',
  code: 'grid.revealBidiControls = true;',
  locales: ['he-IL', 'en-US'],
  controls: [
    check('isolate', 'bidiIsolation', true),
    check('reveal', 'revealBidiControls', true),
  ],
  grid: (values) => ({
    value: { path: 'C:\\Users\\דני\\file.txt', note: 'abc\u202Edef!' },
    bidiIsolation: values['isolate'] === true,
    revealBidiControls: values['reveal'] === true,
  }),
});
