import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F09',
  title: 'Palettes in tabs',
  expected:
    'The tab list follows the ARIA tabs pattern and arrow keys move between tabs. activePaletteChange logs the palette id, switching between groups and tabs keeps the value, and a missing active id falls back to the first tab.',
  controls: [
    choice('layout', 'paletteLayout', 'tabs', ['groups', 'tabs']),
    check('auto', 'autoActivateSelectedTab', true),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    const make = (offset: number) =>
      [0, 50, 100, 150].map((h) => ({ h: h + offset, s: 70, v: 85 }));
    e.swatches = [];
    e.palettes = [
      { id: 'warm', name: 'Warm', swatches: make(0) },
      { id: 'cool', name: 'Cool', swatches: make(180) },
      { id: 'soft', name: 'Soft', swatches: make(90) },
    ];
    e.swatchColumns = 4;
    e.paletteLayout = v.layout as typeof e.paletteLayout;
    e.autoActivateSelectedTab = Boolean(v.auto);
    e.addEventListener('activePaletteChange', (event) =>
      log(
        `activePaletteChange ${JSON.stringify((event as CustomEvent).detail)}`,
      ),
    );
  },
});
