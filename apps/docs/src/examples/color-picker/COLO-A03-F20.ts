import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F20',
  title: 'Out-of-gamut pasted values',
  expected:
    'Paste oklch(0.7 0.4 150) into the hex field. The color is mapped into sRGB, a badge appears and gamutMap logs the input and the mapped color. Clip and chroma reduction give different results, and an in-gamut value removes the badge.',
  controls: [
    choice('mapping', 'gamutMapping', 'css4-chroma', ['clip', 'css4-chroma']),
    check('keep', 'preserveOriginalInput'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showHexField = true;
    e.tolerantParsing = true;
    e.gamutMapping = v.mapping as typeof e.gamutMapping;
    e.preserveOriginalInput = Boolean(v.keep);
    for (const name of ['gamutMap', 'hexCommit'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
