import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F19',
  title: 'Plural and parameterized messages',
  expected:
    'The counter label picks the plural category as the count changes; Arabic shows all six categories.',
  controls: [
    numberControl('count', 'saved swatches', 3, 0, 30),
    choice('locale', 'locale', 'pl', ['en', 'pl', 'ar', 'ru']),
    textControl(
      'plural',
      'plural message',
      '{n, plural, one {# swatch} other {# swatches}}',
    ),
  ],
  setup(e, v, log, button) {
    e.panels = ['hue'];
    e.locale = String(v.locale);
    const n = Number(v.count);
    log(e.getMessage('savedSwatches', { n }));
    button('Custom message', () =>
      log(e.formatMessage(String(v.plural), { n })),
    );
  },
});
