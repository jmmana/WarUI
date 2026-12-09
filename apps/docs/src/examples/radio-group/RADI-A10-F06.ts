import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A10-F06', {
  title: 'Forms and state integration',
  text: 'An external store stays in sync in both directions.',
  setup({ element, button, show }) {
    const store = { plan: 'free' };
    element.value = store.plan;
    element.addEventListener('war-change', () => {
      store.plan = element.value;
      show({ ...store, dirty: element.dirty });
    });
    button('Store sets Business', () => {
      store.plan = 'business';
      element.value = store.plan;
    });
  },
});
