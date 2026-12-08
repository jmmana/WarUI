import { pinInputDemo } from '../../lib/pin-input-demo.js';
import type { WarPinInputEventMap } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A08-F08',
  title: 'Typed events',
  expectedBehavior: 'Event details have typed shapes.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say }) => {
    el.addEventListener('war-complete', (event: Event) => {
      const typed = event as WarPinInputEventMap['war-complete'];
      say(`complete: ${typed.detail.value}`);
    });
  },
});
