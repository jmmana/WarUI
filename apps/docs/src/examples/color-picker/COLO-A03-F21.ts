import { colorpickerExample } from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F21',
  title: 'Custom parser and formatter plugins',
  expected:
    'The word brand is read by a custom parser that runs before the built-in ones. A parser that returns an invalid color is skipped, and a formatter added after mount appears in the copy format list with its label.',
  controls: [],
  setup(e, _v, log, button) {
    e.panels = ['area', 'inputs'];
    e.showHexField = true;
    e.showCopyButton = true;
    e.parsers = [
      { id: 'broken', parse: () => ({ h: Number.NaN, s: 1, v: 1 }) },
      {
        id: 'brand',
        parse: (text) =>
          text.trim() === 'brand' ? { h: 215, s: 80, v: 90 } : undefined,
      },
    ];
    button('Add formatter after mount', () =>
      e.registerFormatter({
        id: 'hue',
        label: 'Hue only',
        format: (color) => `hue ${Math.round(color.h)}`,
      }),
    );
    for (const name of ['parse', 'copy', 'invalidInput'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
  },
});
