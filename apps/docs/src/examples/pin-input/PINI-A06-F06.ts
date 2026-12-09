import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A06-F06',
  title: 'State attributes',
  expectedBehavior: 'data-state updates as you type.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say }) => {
    const read = () =>
      setTimeout(() => say(`data-state: ${el.dataset.state}`), 50);
    el.addEventListener('war-change', read);
    read();
  },
});
