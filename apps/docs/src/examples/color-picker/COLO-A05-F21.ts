import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F21',
  title:
    'Localized labels and screen reader announcements for color intelligence',
  expected:
    'Ratios use the locale number format, labels come from messages, and a polite live region announces contrast changes after announceDelay.',
  controls: [
    choice('locale', 'locale', 'de-DE', ['en-US', 'de-DE']),
    check('announce', 'announceContrast', true),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.showContrast = true;
    e.locale = String(v.locale);
    e.announceContrast = Boolean(v.announce);
    e.announceDelay = 300;
    e.messages = { contrast: 'Contrast {ratio} to 1' };
  },
});
