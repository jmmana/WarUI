import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F04', {
  title: 'Show or hide other fields by choice',
  text: 'A field slotted for a value appears only when it is chosen.',
  setup({ element }) {
    const field = element.ownerDocument.createElement('input');
    field.slot = 'reveal-business';
    field.placeholder = 'Company name';
    element.append(field);
  },
});
