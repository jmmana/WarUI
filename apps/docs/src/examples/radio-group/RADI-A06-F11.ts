import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F11', {
  title: 'Undo and history of choices',
  text: 'Control+Z or the button steps back through a limited history.',
  props: { historyLimit: 5, value: 'free' },
  setup({ element, button }) {
    button('Undo', () => {
      element.undo();
    });
    button('History', () => element.history);
  },
});
