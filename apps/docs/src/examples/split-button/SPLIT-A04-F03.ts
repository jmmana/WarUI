import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A04-F03',
  'Sticky primary action storage persistence (persistSelectionKey)',
  'persistSelectionKey keeps the promoted action across reloads.',
  {
    setup: ({ d, log, button }) => {
      d.persistSelectionKey = 'docs-split';
      button('Show stored value', () =>
        log(localStorage.getItem('war-split:docs-split') ?? 'nothing stored'),
      );
      button('Use session storage', () => {
        d.storageType = 'session';
        log('storageType: session');
      });
    },
    code: "d.persistSelectionKey = 'docs-split';\nbutton('Show stored value', () => log(localStorage.getItem('war-split:docs-split') ?? 'nothing stored'));\nbutton('Use session storage', () => { d.storageType = 'session'; log('storageType: session'); });",
  },
);
