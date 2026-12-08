import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A13-F18',
  'Disabled and Readonly Propagation',
  'A disabled fieldset disables the field; readonly stays focusable.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const set = demo.doc.createElement('fieldset');
      demo.field.before(set);
      set.append(demo.field);
      const read = () =>
        requestAnimationFrame(() => {
          const i = demo.field.inputElement!;
          demo.show({ disabled: i.disabled, readonly: i.readOnly });
        });
      demo.button('Toggle fieldset', () => {
        set.disabled = !set.disabled;
        read();
      });
      demo.button('Toggle readonly', () => {
        demo.field.readonly = !demo.field.readonly;
        read();
      });
    },
  },
);
