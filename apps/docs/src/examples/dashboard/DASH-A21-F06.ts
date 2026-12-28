import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F06',
  'Placeholder and drop-preview tokens',
  'The drop preview has its own fill and outline tokens, with a separate pair for an invalid drop, which also gets stripes and a dotted outline.',
  {
    attributes: { editable: '' },
    code: "el.tokens = { '--war-dash-placeholder-bg': 'var(--war-color-primary-container)' };",
    async setup({ s, button, select, press }) {
      select(
        'Fill',
        [
          'var(--war-color-primary-container)',
          'var(--war-color-surface-variant)',
        ],
        'var(--war-color-primary-container)',
        (v) => {
          s.tokens = { ...s.tokens, '--war-dash-placeholder-bg': v };
        },
      );
      select(
        'Animation',
        ['none', 'war-dash-pulse 1s infinite'],
        'none',
        (v) => {
          s.tokens = { ...s.tokens, '--war-dash-placeholder-animation': v };
        },
      );
      select('Opacity', ['1', '0.6'], '1', (v) => {
        s.tokens = { ...s.tokens, '--war-dash-placeholder-opacity': v };
      });
      button('Pick up orders', () => {
        press('orders', ' ');
        press('orders', 'ArrowDown');
      });
      button('Drop', () => press('orders', ' '));
    },
  },
);
