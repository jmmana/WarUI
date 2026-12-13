import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F14',
  'Per-tile token overrides',
  'A panel can override tokens for itself only, for example its background.',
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
    async setup({ s, toggle }) {
      toggle('Highlight revenue', true, (on) => {
        s.items = s.items.map((p) =>
          p.id === 'revenue'
            ? {
                ...p,
                tokens: on
                  ? {
                      '--war-dash-tile-bg':
                        'var(--war-color-primary-container)',
                    }
                  : {},
              }
            : p,
        );
      });
    },
  },
);
