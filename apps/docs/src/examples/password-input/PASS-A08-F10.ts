import { describe, passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A08-F10',
  'Portals and micro-frontends',
  'Moving the element keeps its value and masks it again.',
  {
    attributes: [['revealable', true]],
    sample: 'demo-only-value',
    setup: ({ field, target, button, log }) => {
      const portal = target.ownerDocument.createElement('aside');
      target.append(portal);
      button('Move to portal', () => {
        portal.append(field);
        log(describe(field.diagnostics()));
      });
    },
  },
);
