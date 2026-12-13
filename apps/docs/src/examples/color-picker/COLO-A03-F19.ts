import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F19',
  title: 'Locale-aware decimals and RTL field layout',
  expected:
    'With a de-DE locale the alpha field shows and reads 33,5 and rejects 1.000. Arabic-Indic digits are read as digits. Copied text is always valid CSS, and dir=rtl mirrors the field order.',
  controls: [
    choice('locale', 'locale', 'de-DE', ['en-US', 'de-DE', 'ar-EG']),
    choice('dir', 'dir', 'ltr', ['ltr', 'rtl']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'alpha', 'inputs'];
    e.showAlpha = true;
    e.showChannelFields = true;
    e.showCopyButton = true;
    e.locale = String(v.locale);
    e.dir = String(v.dir);
    for (const name of ['channelChange', 'invalidInput', 'copy'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80, a: 0.5 };
  },
});
