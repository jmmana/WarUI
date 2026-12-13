import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F05',
  'Drag and resize handle tokens',
  'The size, hit area and colour of handles are tokens, and handleVisibility chooses when they show.',
  {
    attributes: { editable: '' },
    code: "el.handleVisibility = 'hover';",
    async setup({ s, range, select }) {
      select('Visibility', ['always', 'hover', 'never'], 'always', (v) => {
        s.handleVisibility = v as 'always';
      });
      range('Handle size (px)', 6, 24, 12, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-handle-size': `${n}px` };
      });
    },
  },
);
