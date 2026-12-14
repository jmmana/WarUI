import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F18',
  title: 'Palette import from user-supplied data',
  expected:
    'Paste JSON shaped as nested shade objects or arrays and choose a format. The result lists the palettes and one warning per skipped entry with its JSON path. Import is pure: it does not touch the network or any global and the package bundles no third-party palette.',
  controls: [
    choice('format', 'format', 'tailwind', [
      'material',
      'tailwind',
      'openColor',
      'generic',
    ]),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [];
    const sample = {
      red: { 100: { h: 0, s: 20, v: 100 }, 500: 'oops' },
      note: 5,
    };
    button('Import sample', () => {
      const result = e.importPalette(
        JSON.stringify({ red: { 100: 'red-ish', 500: 'oops' } }),
        v.format as 'tailwind',
      );
      log(`warnings ${JSON.stringify(result.warnings)}`);
      const typed = e.importPalette(
        { ramp: { 50: { h: 10, s: 30, v: 100 } } } as never,
        v.format as 'tailwind',
      );
      log(`palettes ${JSON.stringify(typed.palettes)}`);
      void sample;
    });
  },
});
