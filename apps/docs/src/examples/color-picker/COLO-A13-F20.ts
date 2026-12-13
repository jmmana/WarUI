import {
  renderDeclarativeShadowDom,
  renderToStaticPreview,
} from '@warlockcode/warui';
import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F20',
  title: 'SSR and hydration across frameworks',
  expected:
    'Server HTML shows the swatch and value, hydration upgrades it with no layout shift and importing any adapter in Node is safe.',
  controls: [
    check('dsd', 'declarative shadow DOM', true),
    textControl('value', 'value', 'hsl(210, 70%, 50%)'),
  ],
  setup(e, v, log) {
    e.panels = ['area'];
    log(
      v.dsd
        ? renderDeclarativeShadowDom(String(v.value))
        : renderToStaticPreview({ value: String(v.value) }),
    );
  },
});
