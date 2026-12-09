import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A08-F05', {
  title: 'Exposed parts',
  text: 'Every piece has a part name that page CSS can style.',
  props: { summary: true, value: 'team' },
  setup({ element }) {
    const style = element.ownerDocument.createElement('style');
    style.textContent =
      'war-radio-group::part(option-checked) { text-decoration: underline; }';
    element.before(style);
  },
});
