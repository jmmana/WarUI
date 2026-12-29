import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F12',
  'Columns mirrored in right-to-left',
  'Column 0 sits at the start edge and the saved layout does not change.',
  {
    code: "{ dir: 'rtl' }",
    setup({ s, language, select, toggle, panel }) {
      const json = panel();
      const draw = () =>
        void s.updateComplete.then(() => {
          json.textContent = JSON.stringify(language.getLayoutDocument().items);
        });
      select('dir', ['ltr', 'rtl'], 'ltr', (value) => {
        language.setDir(value as 'rtl');
        draw();
      });
      select('Columns', ['12', '2', '4', '6'], '12', (value) => {
        s.columns = Number(value);
        draw();
      });
      toggle('Show column overlay', false, (value) => (s.editOverlay = value));
      draw();
    },
  },
);
