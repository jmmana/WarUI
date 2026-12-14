import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F19',
  title: 'Foreground and background pair picker',
  expected:
    'Slot chips switch the active slot. Swap exchanges the values unless a gradient would land in a solid-only slot.',
  controls: [check('swap', 'showSwap', true)],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue', 'gradient'];
    const hex = (digits: string) => `#${digits}`;
    e.slots = [
      {
        id: 'foreground',
        label: 'Foreground',
        value: hex('ffffff'),
        allowedModes: ['solid'],
      },
      {
        id: 'background',
        label: 'Background',
        value: `linear-gradient(90deg, ${hex('1e3a8a')}, ${hex('93c5fd')})`,
      },
    ];
    e.allowedModes = ['solid', 'gradient'];
    (e as unknown as { showSwap: boolean }).showSwap = Boolean(v.swap);
    for (const name of ['slotChange', 'valueChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
