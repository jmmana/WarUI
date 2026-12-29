import { choice } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F18',
  title: 'Arrows follow the direction',
  expected:
    'In right-to-left the left arrow expands; keyboardMap is in inline terms.',
  code: "grid.keyboardMap = { InlineEnd: 'expand', InlineStart: 'collapse' };",
  locales: ['fa-IR', 'en-US'],
  controls: [choice('mode', 'navigationMode', 'row', ['row', 'cell'])],
  grid: (values) => ({
    value: { font: { size: { value: 2 } }, width: 120 },
    navigationMode: values['mode'] as 'row' | 'cell',
    keyboardMap: { '+': 'expand', '-': 'collapse' },
  }),
});
