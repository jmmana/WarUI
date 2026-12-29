import {
  getContrastFailures,
  createDashboardTheme,
  formatDashboardTheme,
  setDashboardTheme,
} from '@warlockcode/warui/components/dashboard-layout/dashboard-themes';
import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F19',
  'Custom theme authoring',
  'createDashboardTheme names a set of tokens over a base theme, setDashboardTheme makes it a value of theme, and formatDashboardTheme writes it as CSS or JSON. Weak contrast is listed below.',
  {
    code: "import { createDashboardTheme, setDashboardTheme } from '@warlockcode/warui/components/dashboard-layout/dashboard-themes';\n\nregisterTheme(createDashboardTheme('corporate', { extends: 'dark', tokens: { '--war-dash-radius-tile': '2px' } }));\nel.theme = 'corporate';",
    async setup({ s, doc, stage, log, button, select, range }) {
      let base = 'light';
      let format: 'css' | 'json' = 'css';
      const tokens: Record<string, string> = {};
      const apply = () => {
        setDashboardTheme(
          createDashboardTheme('docs-brand', { extends: base, tokens }),
        );
        s.setAttribute('theme', 'docs-brand');
        s.requestUpdate();
        const weak = getContrastFailures('docs-brand');
        log(
          weak.length
            ? weak
                .map(
                  (w) => `${w.pair}: ${w.ratio.toFixed(1)}, needs ${w.needs}`,
                )
                .join('; ')
            : 'contrast passes',
        );
      };
      select('Base theme', ['light', 'dark', 'high-contrast'], 'light', (v) => {
        base = v;
        apply();
      });
      const color = (label: string, token: string) => {
        const wrap = doc.createElement('label');
        const input = doc.createElement('input');
        input.type = 'color';
        input.addEventListener('input', () => {
          tokens[token] = input.value;
          apply();
        });
        wrap.append(`${label} `, input);
        stage.prepend(wrap);
      };
      color('Title', '--war-dash-title-color');
      color('Panel', '--war-dash-tile-bg');
      range('Radius (px)', 0, 24, 6, (n) => {
        tokens['--war-dash-radius-tile'] = `${n}px`;
        apply();
      });
      select('Export as', ['css', 'json'], 'css', (v) => {
        format = v as 'css';
      });
      button('Export', () => log(formatDashboardTheme('docs-brand', format)));
      apply();
    },
  },
);
