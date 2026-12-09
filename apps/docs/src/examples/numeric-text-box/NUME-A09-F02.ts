import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A09-F02',
  'Translatable strings',
  'Messages can be replaced per language.',
  [
    ['label', 'Cantidad'],
    ['required', true],
  ],
  (field) => {
    Object.assign(field, {
      messages: {
        required: 'Se requiere un valor.',
        badInput: 'Introduce un numero valido.',
      },
    });
  },
);
