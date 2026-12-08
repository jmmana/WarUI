import type { WarPasswordInput } from '@warlockcode/warui';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A06-F12',
  'Token export and strict style policies',
  'Lists the public tokens; the shadow tree uses no inline style attributes.',
  {
    attributes: [['strength-meter', true]],
    sample: 'sunshine7',
    setup: ({ field, button, log }) => {
      button('Export tokens', () => {
        const css = String(
          (field.constructor as typeof WarPasswordInput).styles,
        );
        log([...new Set(css.match(/--war-[a-z-]+/g))].join(' '));
      });
    },
  },
);
