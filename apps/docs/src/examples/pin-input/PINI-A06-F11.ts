import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { applyPinInputTheme } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A06-F11',
  title: 'Scoped theming',
  expectedBehavior: 'Only the scoped area changes.',
  controls: [],
  attributes: () => [['value', '123456']],
  setup: (el, { target, button }) => {
    const other = el.cloneNode() as HTMLElement;
    const scope = target.ownerDocument.createElement('div');
    scope.append(other);
    target.append(scope);
    button('Theme the second one', () => {
      applyPinInputTheme(scope, { '--war-pin-input-radius': '50%' });
    });
  },
});
