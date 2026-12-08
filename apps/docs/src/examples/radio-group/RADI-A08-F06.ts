import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A08-F06', {
  title: 'State attributes for styling',
  text: 'data-state on the host and options follows the group at once.',
  setup({ element, show }) {
    element.addEventListener('war-change', () => {
      queueMicrotask(() => {
        void element.updateComplete.then(() => {
          show(`data-state="${element.dataset.state}"`);
        });
      });
    });
  },
});
