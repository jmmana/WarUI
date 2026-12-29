import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F18',
  title: 'Arrows follow the direction',
  expected:
    'In right-to-left the left arrow expands; keyboardMap is in inline terms.',
  code: "grid.keyboardMap = { InlineEnd: 'expand', InlineStart: 'collapse' };",
  locales: ['fa-IR', 'en-US'],
  grid: () => ({
    value: { font: { size: { value: 2 } } },
    keyboardMap: { '+': 'expand', '-': 'collapse' },
  }),
});
