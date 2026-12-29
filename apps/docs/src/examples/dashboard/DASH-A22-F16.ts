import { liveLanguage } from '../../lib/dashboard-language-example.js';
import { parsePhysicalLayout } from '@warlockcode/warui/components/dashboard-layout/dashboard-language';
export default liveLanguage(
  'DASH-A22-F16',
  'One saved layout for both directions',
  'The saved JSON is the same in ltr and rtl, and physical layouts are converted.',
  {
    code: '{}',
    setup({ language, select, button, panel }) {
      const json = panel();
      let saved = language.getLayoutDocument();
      select('dir', ['ltr', 'rtl'], 'ltr', (value) =>
        language.setDir(value as 'rtl'),
      );
      button('Save layout', () => {
        saved = language.getLayoutDocument();
        json.textContent = JSON.stringify(saved);
      });
      button('Load saved layout', () => void language.setLayoutDocument(saved));
      button('Import physical layout', () => {
        const items = parsePhysicalLayout(
          [{ id: 'revenue', left: 0, top: 0, width: 4, height: 2 }],
          { dir: 'rtl', columns: 12 },
        );
        language.setLayoutDocument({ version: 1, columns: 12, items });
      });
    },
  },
);
