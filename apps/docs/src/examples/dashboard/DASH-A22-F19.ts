import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F19',
  'Titles in their own direction',
  'Mixed scripts keep their order next to the chrome.',
  {
    code: '{ bidiIsolation: true }',
    setup({ s, language, select, field, toggle }) {
      let title = 'Q3 Revenue (USD)';
      let titleDir: 'auto' | 'ltr' | 'rtl' = 'auto';
      const draw = () => {
        s.items = s.items.map((p, i) => (i ? p : { ...p, title, titleDir }));
      };
      select('Dashboard dir', ['rtl', 'ltr'], 'rtl', (value) =>
        language.setDir(value as 'rtl'),
      );
      select('Title dir', ['auto', 'ltr', 'rtl'], 'auto', (value) => {
        titleDir = value as 'auto';
        draw();
      });
      field('Title', title, (value) => {
        title = value;
        draw();
      });
      toggle('Isolation', true, (value) => {
        language.setOptions({ bidiIsolation: value });
        s.bidi = value ? 'auto' : 'off';
      });
      language.setDir('rtl');
      draw();
    },
  },
);
