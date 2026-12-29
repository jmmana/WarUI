import {
  liveLanguage,
  sampleCatalogs,
} from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F02',
  'Replace the whole catalog',
  'Apply a catalog and every label and next announcement uses it; bad JSON keeps the last one.',
  {
    code: '{}',
    setup({ language, field, select, button, panel, watch }) {
      const error = panel();
      error.setAttribute('role', 'alert');
      const editor = field('Catalog JSON', '{}', () => {}, true);
      select('Catalog', ['en', 'fr', 'de'], 'en', (value) => {
        editor.value = JSON.stringify(sampleCatalogs[value], null, 1);
      });
      button('Apply catalog', () => {
        try {
          language.setMessages(JSON.parse(editor.value) as never);
          error.textContent = '';
        } catch (problem) {
          error.textContent = String(problem);
        }
      });
      watch('war-messages-change');
    },
  },
);
