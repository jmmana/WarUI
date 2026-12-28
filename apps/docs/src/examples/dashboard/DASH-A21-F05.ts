import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F05',
  'Drag and resize handle tokens',
  'The size, hit area and colour of handles are tokens, and handleVisibility chooses when they show. The hit area is never under 24 px, and 44 px on touch screens.',
  {
    attributes: { editable: '' },
    code: "el.handleVisibility = 'hover';",
    async setup({ s, range, select }) {
      select(
        'Visibility',
        ['always', 'hover', 'focus', 'never'],
        'always',
        (v) => {
          s.handleVisibility = v as 'always';
        },
      );
      range('Handle size (px)', 6, 24, 12, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-handle-size': `${n}px` };
      });
      range('Hit area (px)', 24, 48, 24, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-handle-hit-size': `${n}px` };
      });
    },
  },
);
