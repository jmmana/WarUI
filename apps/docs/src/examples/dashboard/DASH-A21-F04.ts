import { dashboardChromePresets } from '@warlockcode/warui/components/dashboard-layout/dashboard-chrome-presets';
import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F04',
  'Tile chrome tokens',
  'The flat, outlined, elevated and ghost presets are token sets; header height and title font are tokens too.',
  {
    code: "import { dashboardChromePresets } from '@warlockcode/warui/components/dashboard-layout/dashboard-chrome-presets';\n\nel.tokens = dashboardChromePresets.ghost;",
    async setup({ s, range, select }) {
      let preset: Record<string, string> = {};
      let extra: Record<string, string> = {};
      const apply = () => {
        s.tokens = { ...preset, ...extra };
      };
      select(
        'Preset',
        ['default', 'flat', 'outlined', 'elevated', 'ghost'],
        'default',
        (v) => {
          preset = v === 'default' ? {} : dashboardChromePresets[v as 'flat'];
          apply();
        },
      );
      range('Header height (px)', 24, 56, 32, (n) => {
        extra = { ...extra, '--war-dash-header-height': `${n}px` };
        apply();
      });
      select(
        'Title font',
        ['inherit', 'serif', 'monospace'],
        'inherit',
        (v) => {
          extra = {
            ...extra,
            '--war-dash-title-font': v === 'inherit' ? '' : `1rem ${v}`,
          };
          apply();
        },
      );
    },
  },
);
