import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F16',
  title: 'Mirrored name splitter',
  expected:
    'The name column starts at the inline start; arrows move the handle as they point.',
  code: 'grid.minColumnWidth = 120;',
  locales: ['he-IL', 'en-US'],
  controls: [
    {
      name: 'min',
      label: 'Minimum column width (px)',
      type: 'text',
      default: '120',
    },
  ],
  grid: (values) => ({
    value: { width: 1234.5, opacity: 0.75, offset: -42 },
    nameWidth: 40,
    minColumnWidth: Number(values['min']),
  }),
});
