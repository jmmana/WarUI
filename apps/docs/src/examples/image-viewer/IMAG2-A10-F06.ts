import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A10-F06',
  'Forms and state integration',
  'A form field follows the shown image: user changes mark it dirty, outside updates and reset do not loop.',
  {
    setup: async ({ s, button, log }) => {
      const { connectImageViewerField } = await import('@warlockcode/warui');
      const field = connectImageViewerField(s, {
        onChange: (i) => log(`onChange ${i}, dirty ${field.dirty}`),
        onBlur: () => log('onBlur'),
      });
      button('Set value 2 from outside', () => {
        field.setValue(2);
        log(`outside update, dirty ${field.dirty}`);
      });
      button('Reset', () => {
        field.reset();
        log(`reset, value ${field.value}, dirty ${field.dirty}`);
      });
    },
    code: 'const field = connectImageViewerField(s, { onChange: field.onChange, onBlur: field.onBlur });\nfield.setValue(2); field.reset();',
  },
);
