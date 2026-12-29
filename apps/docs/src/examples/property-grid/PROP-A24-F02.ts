import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F02',
  title: 'Locale switched while the grid runs',
  expected: 'Texts and formats change; open rows, focus and drafts stay.',
  code: "await api.setLocale('de-DE');",
  locales: ['en-US', 'es-ES', 'de-DE', 'fr-FR', 'ja-JP', 'ar-EG', 'he-IL'],
  grid: () => ({ value: { width: 1234.5, opacity: 0.75, offset: -42 } }),
});
