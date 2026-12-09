import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A10-F10',
  'Portals and micro-frontends',
  'Register under another tag to avoid clashes.',
  [
    ['label', 'Prefixed tag'],
    ['value', '1'],
  ],
  (field) => {
    (
      customElements.get('war-numeric-text-box') as unknown as {
        registerWithPrefix(prefix: string): string;
      }
    ).registerWithPrefix('shop');
  },
);
