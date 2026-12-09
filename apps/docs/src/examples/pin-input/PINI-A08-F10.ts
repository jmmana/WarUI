import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { mountPinInput } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A08-F10',
  title: 'Portals and micro-frontends',
  expectedBehavior: 'Mounting and destroying leaves nothing behind.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { target, button }) => {
    let mounted: { destroy: () => void } | undefined;
    button('Mount', () => {
      mounted?.destroy();
      mounted = mountPinInput(target, { length: 4 });
    });
    button('Destroy', () => mounted?.destroy());
  },
});
