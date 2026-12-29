import { check } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F03',
  title: 'Own bundles and partial overrides',
  expected: 'A JSON override replaces only its keys.',
  code: "api.registerMessages('pl-PL', { propertyGridSearch: 'Szukaj' });\ngrid.messages = { propertyGridSearch: 'Find' };",
  locales: ['en-US', 'pl-PL'],
  controls: [
    {
      name: 'json',
      label: 'Override (JSON)',
      type: 'text',
      default: '{"propertyGridSearch":"Find a property"}',
    },
    check('global', 'Apply to every grid', false),
  ],
  grid: () => ({ value: { width: 1234.5, opacity: 0.75, offset: -42 } }),
  run: (grid, api, log, values) => {
    try {
      const bundle = JSON.parse(String(values['json'])) as Record<
        string,
        string
      >;
      if (values['global'] === true)
        api.registerMessages(String(values['locale']), bundle);
      else grid.messages = bundle;
    } catch (error) {
      log(String(error));
    }
  },
});
