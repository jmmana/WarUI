import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F11',
  title: 'Screen reader announcements of value changes',
  expected:
    'One polite, atomic live region mirrors what would be spoken. Keyboard changes on a focused slider are not repeated there; swatch clicks, pastes and drag ends add one entry.',
  controls: [
    check('announce', 'announceChanges', true),
    numberControl('debounce', 'announceDebounceMs', 150, 0, 1000),
    check('api', 'announceProgrammatic', true),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue'];
    e.defaultValue = { h: 20, s: 80, v: 90 };
    e.announceChanges = Boolean(v.announce);
    e.announceDebounceMs = Number(v.debounce);
    e.announceProgrammatic = Boolean(v.api);
    const lines: string[] = [];
    e.onAnnounce = (message) => {
      lines.push(message);
      log(lines.slice(-4).join(' | '));
    };
    button('Programmatic change', () =>
      e.setValue({ h: Math.round(Math.random() * 360), s: 80, v: 90 }),
    );
    button('Custom message', () => e.announce('Palette saved'));
  },
});
