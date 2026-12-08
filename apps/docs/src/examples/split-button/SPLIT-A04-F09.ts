import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A04-F09',
  'Split button inside toolbar / action bar with consistent spacing',
  'In a toolbar the control lines up with its neighbours.',
  {
    setup: ({ d, stage, el, make }) => {
      const bar = el('div', '', {
        role: 'toolbar',
        'aria-label': 'Editor',
        style: 'display:flex;gap:.5rem;align-items:center',
      });
      stage.append(bar);
      bar.append(
        el('button', 'Bold', {
          type: 'button',
          style: 'min-block-size:2.25rem',
        }),
        d,
        make({ label: 'Export', appearance: 'outline' }),
      );
    },
    code: "const bar = el('div', '', { role: 'toolbar', 'aria-label': 'Editor', style: 'display:flex;gap:.5rem;align-items:center' });\nstage.append(bar);\nbar.append(el('button', 'Bold', { type: 'button', style: 'min-block-size:2.25rem' }), d, make({ label: 'Export', appearance: 'outline' }));",
  },
);
