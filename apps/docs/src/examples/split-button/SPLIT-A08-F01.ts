import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A08-F01',
  'Plain JavaScript & TypeScript Custom Element API (<war-split-button>)',
  'A custom element with war-menu-item children and typed events.',
  {
    setup: ({ d, log, el }) => {
      d.items = [];
      d.append(
        el('war-menu-item', 'Publish', { 'item-id': 'publish' }),
        el('war-menu-item', 'Discard', {
          'item-id': 'discard',
          destructive: '',
        }),
      );
      d.addEventListener('war-select', (event) =>
        log(
          `typed detail id: ${(event as CustomEvent<import('@warlockcode/warui').WarDropdownSelectDetail>).detail.id}`,
        ),
      );
    },
    code: "d.items = [];\nd.append(el('war-menu-item', 'Publish', { 'item-id': 'publish' }), el('war-menu-item', 'Discard', { 'item-id': 'discard', destructive: '' }));\nd.addEventListener('war-select', (event) => log(`typed detail id: ${(event as CustomEvent<import('@warlockcode/warui').WarDropdownSelectDetail>).detail.id}`));",
  },
);
