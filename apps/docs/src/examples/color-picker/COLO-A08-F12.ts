import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F12',
  title: 'Announcement verbosity levels',
  expected:
    'Changing verbosity changes the slider value text and the live region messages at once. off keeps the numeric value text only. Persistence is opt-in and stays on the device.',
  controls: [
    choice('level', 'verbosity', 'full', ['off', 'name', 'value', 'full']),
    check('persist', 'persistVerbosity', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.defaultValue = { h: 140, s: 70, v: 70 };
    e.persistVerbosity = Boolean(v.persist);
    e.setVerbosity(String(v.level));
    e.announceDebounceMs = 0;
    e.onAnnounce = (message) => log(`live: ${message}`);
    void e.updateComplete.then(() =>
      log(
        `valuetext: ${e.getAxisElement('hue')?.getAttribute('aria-valuetext') ?? '-'}`,
      ),
    );
  },
});
