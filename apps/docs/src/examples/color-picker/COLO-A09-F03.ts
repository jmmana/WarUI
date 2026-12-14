import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F03',
  title: 'Localized channel names and abbreviations',
  expected:
    'Channel labels switch between the localized short and full forms or disappear, while the accessible names always use the full form.',
  controls: [
    choice('locale', 'locale', 'es', ['en', 'es', 'de', 'fr', 'ja']),
    choice('style', 'channelLabelStyle', 'short', ['short', 'full', 'none']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.locale = String(v.locale);
    e.channelLabelStyle = v.style as typeof e.channelLabelStyle;
    log(['r', 'g', 'b'].map((k) => e.getMessage(`ch.${k}.full`)).join(' / '));
  },
});
