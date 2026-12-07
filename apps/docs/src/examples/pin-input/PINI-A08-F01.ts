import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A08-F01',
  title: 'Plain JavaScript',
  expectedBehavior: 'Standard events report the code.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say }) => {
    el.addEventListener('war-change', (event: Event) =>
      say((event as CustomEvent).detail.value),
    );
  },
});
