import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F06',
  title: 'Saturation area handle customization',
  expected:
    'The handle restyles live, and in adaptive mode the ring flips between light and dark over dark or light regions.',
  controls: [
    numberControl('size', 'handle size', 16, 8, 40),
    numberControl('border', 'border width', 2, 0, 6),
    choice('fill', 'handleFill', 'hollow', ['hollow', 'color']),
    choice('contrast', 'handleContrast', 'adaptive', ['adaptive', 'fixed']),
    check('shadow', 'shadow', true),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.handleFill = v.fill as typeof e.handleFill;
    e.handleContrast = v.contrast as typeof e.handleContrast;
    e.tokens = {
      'handle-size': `${Number(v.size)}px`,
      'handle-border-width': `${Number(v.border)}px`,
      'handle-shadow': v.shadow ? '0 1px 4px #00000066' : 'none',
    };
    e.addEventListener('valueInput', () =>
      log(`ring ${e.style.getPropertyValue('--war-cp-handle-border-color')}`),
    );
  },
});
