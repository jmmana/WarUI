import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { pinInputAdapters } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A08-F09',
  title: 'Data adapters',
  expectedBehavior: 'The code converts to other shapes.',
  controls: [],
  attributes: () => [
    ['type', 'alphanumeric'],
    ['length', '8'],
  ],
  setup: (el, { say }) => {
    el.addEventListener('war-change', (event: Event) =>
      say(pinInputAdapters.dashed.toModel((event as CustomEvent).detail.value)),
    );
  },
});
