import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F06',
  'Lazy loading of features',
  'Optional panels render only after they are enabled.',
  {
    setup: ({ field, button, log }) => {
      button('Enable meter and keyboard', () => {
        field.strengthMeter = field.virtualKeyboard = true;
      });
      button('Count nodes', () =>
        log(`${field.shadowRoot?.querySelectorAll('*').length} nodes`),
      );
    },
  },
);
