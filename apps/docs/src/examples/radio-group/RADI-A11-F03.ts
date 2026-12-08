import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F03', {
  title: 'Incremental updates and animation',
  text: 'Rows are reused when reordered and updates can be paused.',
  setup({ element, button }) {
    button('Reverse', () => {
      element.options = [...(element.options ?? [])].reverse();
    });
    button('Pause', () => {
      element.pause();
    });
    button('Resume', () => {
      element.pause(false);
    });
  },
});
