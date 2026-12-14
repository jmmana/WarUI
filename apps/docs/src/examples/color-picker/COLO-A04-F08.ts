import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F08',
  title: 'Named palettes in groups',
  expected:
    'Groups render in order with their name as a heading, and exactly one swatch is selected across all groups. swatchSelect includes the paletteId, collapsible groups report aria-expanded, and empty groups are hidden.',
  controls: [check('collapse', 'collapsibleGroups', true)],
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
    e.paletteLayout = 'groups';
    e.collapsibleGroups = Boolean(v.collapse);
    e.addEventListener('swatchSelect', (event) =>
      log(`swatchSelect ${JSON.stringify((event as CustomEvent).detail)}`),
    );
  },
});
