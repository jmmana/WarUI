import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F07', {
  title: 'Error boundaries and recovery',
  text: 'A failing template raises war-error and plain labels are shown.',
  setup({ element, watch }) {
    watch('war-error');
    element.itemTemplate = () => {
      throw new Error('Broken template');
    };
  },
});
