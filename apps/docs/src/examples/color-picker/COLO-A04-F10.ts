import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F10',
  title: 'Recent colors (session history)',
  expected:
    'Choosing a color adds it to a Recent group. Duplicates move to the front, the list never exceeds recentMax, and no-color choices are not recorded. recentChange logs the whole ordered list.',
  controls: [
    numberControl('max', 'recentMax', 4, 1, 12),
    choice('on', 'recentCommitOn', 'change', ['change', 'swatch']),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [0, 40, 80, 150, 200, 250, 290, 330].map((h) => ({
      h,
      s: 70,
      v: 85,
    }));
    e.swatchColumns = 4;
    e.showRecent = true;
    e.recentMax = Number(v.max);
    e.recentCommitOn = v.on as typeof e.recentCommitOn;
    e.addEventListener('recentChange', (event) =>
      log(`recentChange ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    button('clearRecent()', () => e.clearRecent());
  },
});
