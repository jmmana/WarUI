import { choice } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F14',
  title: 'Search as the locale compares',
  expected: 'Accents and case are ignored by default and the match is marked.',
  code: "grid.searchOptions = { sensitivity: 'base', matchFields: ['label'] };",
  locales: ['fr-FR', 'tr-TR', 'en-US'],
  controls: [
    { name: 'search', label: 'Search', type: 'text', default: 'echelle' },
    choice('sensitivity', 'Sensitivity', 'base', [
      'base',
      'accent',
      'case',
      'variant',
    ]),
  ],
  grid: (values) => ({
    value: { echelle: 1, largest: 10, resume: 'x', item: 'I' },
    descriptors: {
      echelle: { label: 'Échelle' },
      largest: { label: 'Échelle maximale' },
      resume: { label: 'Résumé' },
    },
    search: String(values['search']),
    searchOptions: {
      sensitivity: values['sensitivity'] as
        'base' | 'accent' | 'case' | 'variant',
    },
  }),
});
