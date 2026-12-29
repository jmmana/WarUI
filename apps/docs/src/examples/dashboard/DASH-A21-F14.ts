import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F14',
  'Per-tile token overrides',
  'updateItem changes the tokens of one panel. Values with url() are refused; strictTokens also refuses names outside --war-dash and leaves tokens out of layouts.',
  {
    items: sampleItems().map((p) =>
      p.id === 'revenue'
        ? {
            ...p,
            tokens: {
              '--war-dash-tile-bg': 'var(--war-color-primary-container)',
            },
          }
        : p,
    ),
    code: "{ id: 'revenue', tokens: { '--war-dash-tile-bg': 'var(--war-color-primary-container)' } }",
    async setup({ s, log, toggle, select }) {
      const paint = (id: string, value: string) =>
        s.updateItem(id, {
          tokens: value ? { '--war-dash-tile-bg': value } : {},
        });
      toggle('Highlight revenue', true, (on) =>
        paint('revenue', on ? 'var(--war-color-primary-container)' : ''),
      );
      select(
        'Highlight another',
        ['none', 'orders', 'alerts'],
        'none',
        (id) => {
          if (id !== 'none') paint(id, 'var(--war-color-surface-variant)');
        },
      );
      toggle('strictTokens', false, (on) => {
        s.strictTokens = on;
        log('getLayout tokens: ' + Boolean(s.getPanel('revenue')?.tokens));
      });
    },
  },
);
