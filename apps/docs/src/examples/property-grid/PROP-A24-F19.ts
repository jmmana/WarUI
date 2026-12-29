import { choice } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F19',
  title: 'Mirrored editors',
  expected:
    'Native lists, spinners and pickers follow the direction of the grid.',
  code: "grid.layoutDirection = 'rtl';",
  locales: ['he-IL', 'en-US'],
  controls: [
    choice('direction', 'layoutDirection', 'auto', ['auto', 'ltr', 'rtl']),
    choice('placement', 'popupPlacement', 'start', [
      'start',
      'end',
      'start-top',
      'end-bottom',
    ]),
  ],
  grid: (values) => ({
    value: { align: 'start', color: '#3366ff', date: '2025-01-15', count: 3 },
    descriptors: {
      align: { type: 'select', options: ['start', 'end'] },
      color: { type: 'color' },
      date: { type: 'date' },
    },
    popupPlacement: values['placement'] as 'start' | 'end',
    layoutDirection: values['direction'] as 'auto' | 'ltr' | 'rtl',
  }),
});
