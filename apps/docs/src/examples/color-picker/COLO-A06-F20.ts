import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F20',
  title: 'Contrast check for color pairs',
  expected:
    'The panel shows the worst-case ratio over the gradient with a marker where it occurs and a text and icon pass or fail status.',
  controls: [
    choice('algorithm', 'contrastAlgorithm', 'wcag2', ['wcag2', 'apca']),
    choice('target', 'contrastTarget', 'AA', ['AA', 'AAA', 'large']),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    const hex = (digits: string) => `#${digits}`;
    e.slots = [
      { id: 'foreground', label: 'Text', value: hex('ffffff') },
      {
        id: 'background',
        label: 'Background',
        value: `linear-gradient(90deg, ${hex('1e3a8a')}, ${hex('93c5fd')})`,
      },
    ];
    e.contrastCheck = true;
    e.contrastAlgorithm = v.algorithm as typeof e.contrastAlgorithm;
    e.contrastTarget = v.target as typeof e.contrastTarget;
    for (const name of ['contrastChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
