import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A06-F11',
  'Scoped theming and inheritance',
  'Variables set on a container apply only to the fields inside it.',
  {
    sample: 'demo-only-value',
    setup: ({ field, another }) => {
      const scope = field.ownerDocument.createElement('div');
      scope.style.setProperty('--war-password-radius', '999px');
      field.before(scope);
      scope.append(field);
      another({ label: 'Outside the scope' });
    },
  },
);
