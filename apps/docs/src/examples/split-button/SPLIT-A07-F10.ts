import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A07-F10',
  'Direction-aware prefix/suffix icon alignment on primary button',
  'Prefix and suffix icons follow the writing direction.',
  {
    setup: ({ d, button, el }) => {
      d.append(
        el('span', '★', { slot: 'prefix' }),
        el('span', '↵', { slot: 'suffix' }),
      );
      button('Toggle dir', () => {
        d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
    code: "d.append(el('span', '★', { slot: 'prefix' }), el('span', '↵', { slot: 'suffix' }));\nbutton('Toggle dir', () => { d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl'; });",
  },
);
