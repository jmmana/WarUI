import { check } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F17',
  title: 'Mirrored indentation and carets',
  expected:
    'Indentation grows from the inline start; collapsed carets point to the inline end.',
  code: "grid.indentSize = 24;\ngrid.caretIcon = (open) => (open ? '▾' : '▸');",
  locales: ['ar-EG', 'en-US'],
  controls: [
    { name: 'indent', label: 'Indent (px)', type: 'text', default: '24' },
    check('custom', 'Custom caret', false),
  ],
  grid: (values) => ({
    value: { font: { size: { value: 2 } }, width: 120 },
    indentSize: Number(values['indent']),
    ...(values['custom'] === true && {
      caretIcon: (open: boolean) => (open ? '▾' : '▸'),
    }),
  }),
});
