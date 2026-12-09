import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A10-F06',
  'Forms and state integration',
  'A form field follows the divider position: user moves make it dirty, outside updates and reset do not loop.',
  {
    setup: async ({ s, button, log }) => {
      const { connectImageComparerField } = await import('@warlockcode/warui');
      const field = connectImageComparerField(s, {
        onChange: (p) => log(`onChange ${p}, dirty ${field.dirty}`),
        onBlur: () => log('onBlur'),
      });
      button('Set value 80 from outside', () => {
        field.setValue(80);
        log(`outside update, value ${field.value}, dirty ${field.dirty}`);
      });
      button('Reset', () => {
        field.reset();
        log(`reset, value ${field.value}, dirty ${field.dirty}`);
      });
    },
    code: 'const field = connectImageComparerField(s, { onChange: field.onChange, onBlur: field.onBlur });\nfield.setValue(80); field.reset();',
  },
);
