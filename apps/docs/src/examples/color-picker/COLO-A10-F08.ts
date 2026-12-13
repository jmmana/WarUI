import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F08',
  title: 'Track customization',
  expected:
    'Tracks restyle live; a custom hue gradient changes the look but not how hue values map to positions.',
  controls: [
    numberControl('thickness', 'thickness', 16, 8, 32),
    numberControl('radius', 'radius', 6, 0, 16),
    check('border', 'inner border', false),
    choice('stops', 'hue stops', 'default', ['default', 'smooth', 'custom']),
    numberControl('area', 'area radius', 4, 0, 20),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.hueTrackStops =
      v.stops === 'smooth'
        ? [
            '#ff0000',
            '#ffff00',
            '#00ff00',
            '#00ffff',
            '#0000ff',
            '#ff00ff',
            '#ff0000',
          ]
        : v.stops === 'custom'
          ? ['#222222', '#ff8800', '#ffffff']
          : undefined;
    e.tokens = {
      'track-thickness': `${Number(v.thickness)}px`,
      'track-radius': `${Number(v.radius)}px`,
      'track-border-width': v.border ? '1px' : '0px',
      'area-radius': `${Number(v.area)}px`,
    };
  },
});
