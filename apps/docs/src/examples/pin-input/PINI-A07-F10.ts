import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { sortPinInputLabels } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A07-F10',
  title: 'Sorting and abbreviations',
  expectedBehavior: 'Channels sort by locale and the countdown is short.',
  controls: [],
  attributes: () => [
    ['expires-in', '60'],
    ['abbreviate', true],
  ],
  setup: (el, { say }) => {
    say(sortPinInputLabels(['SMS', 'Éléphant', 'Email'], 'fr').join(', '));
  },
});
