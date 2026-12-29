import { check } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F05',
  title: 'Named placeholders, always text',
  expected: 'The query is inserted as text where the translation puts it.',
  code: "api.formatMessage('query', { query: '<img onerror>' });",
  controls: [
    {
      name: 'query',
      label: 'Search text',
      type: 'text',
      default: '<img src=x onerror=alert(1)>',
    },
    check('filter', 'Search the grid for it', false),
  ],
  grid: (values) => ({
    value: { width: 1234.5, opacity: 0.75, offset: -42 },
    messages: { query: 'No properties match "{query}"' },
    search: values['filter'] ? String(values['query']) : '',
  }),
  run: (_grid, api, log, values) =>
    log(api.formatMessage('query', { query: String(values['query']) })),
});
