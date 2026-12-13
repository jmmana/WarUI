import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';
import { registerColorDictionary } from '@warlockcode/warui';

export default colorpickerExample({
  id: 'COLO-A09-F09',
  title: 'Pluggable color-name dictionaries',
  expected:
    'Brand names win when their dictionary comes first, and disabling a dictionary removes its names at once.',
  controls: [
    check('brandFirst', 'brand dictionary first', true),
    check('brand', 'brand enabled', true),
    check('fr', 'french enabled', true),
    check('css', 'css enabled', true),
  ],
  setup(e, v, log) {
    registerColorDictionary({
      id: 'brand',
      names: { Ember: '#ff0000', Lagoon: '#0000ff' },
    });
    e.panels = ['hue'];
    e.locale = 'fr';
    e.defaultValue = { h: 0, s: 100, v: 100 };
    e.colorDictionaries = v.brandFirst
      ? ['brand', 'css-fr', 'css']
      : ['css-fr', 'brand', 'css'];
    e.disabledColorDictionaries = [
      ...(v.brand ? [] : ['brand']),
      ...(v.fr ? [] : ['css-fr']),
      ...(v.css ? [] : ['css']),
    ];
    e.localizedReadout = ['name'];
    log(`dictionaries: ${e.colorDictionaries.join(' > ')}`);
  },
});
