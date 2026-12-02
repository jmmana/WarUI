import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A03-F07',
  'Tutorial video',
  'Enable the tutorial, then open it to reveal media controls without autoplay.',
  { name: 'enabled', label: 'Offer tutorial', type: 'checkbox', default: true },
  { type: 'first-use' },
  '',
  (el, value) => {
    state(el).media =
      value === true
        ? {
            label: 'Open tutorial',
            href: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
          }
        : undefined;
  },
);
