import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F11',
  'Direction: ltr, rtl or auto',
  'With auto the dashboard follows its container; an explicit value wins.',
  {
    code: "{ dir: 'auto' }",
    options: () => ({ dir: 'auto' }),
    setup({ s, language, stage, select, panel, log }) {
      const shown = panel();
      const draw = () =>
        void s.updateComplete.then(() => {
          shown.textContent = `Resolved: ${language.getResolvedDir()}`;
        });
      select('Component dir', ['auto', 'ltr', 'rtl'], 'auto', (value) => {
        language.setDir(value as 'auto');
        draw();
      });
      select('Container dir', ['ltr', 'rtl'], 'ltr', (value) => {
        stage.dir = value;
        draw();
      });
      s.addEventListener('war-dir-change', (event) => {
        log(JSON.stringify((event as CustomEvent).detail));
        draw();
      });
      draw();
    },
  },
);
