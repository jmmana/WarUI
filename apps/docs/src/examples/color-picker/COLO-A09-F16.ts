import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F16',
  title: 'Localized aria-valuetext and announcements',
  expected:
    'The mirrored valuetext follows the message template, and reordering placeholders reorders the spoken output.',
  controls: [
    choice('locale', 'locale', 'ja', ['en', 'de', 'fr', 'ja', 'ar']),
    textControl('template', 'opacity template', '{n}% opacity'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.defaultValue = { h: 120, s: 50, v: 50, a: 0.5 };
    e.locale = String(v.locale);
    e.messages =
      String(v.template) === '{n}% opacity'
        ? undefined
        : { opacity: String(v.template) };
    e.localizedReadout = ['valuetext'];
    e.onAnnounce = (d) => log(`announce ${JSON.stringify(d)}`);
  },
});
