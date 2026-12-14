import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F02',
  title: 'Controlled live and commit events',
  expected:
    'Live events preview each movement. A completed gesture commits once; external assignments are silent.',
  controls: [
    check('controlled', 'Controlled', true),
    choice('format', 'Output format', 'hex', ['hex', 'rgb', 'hsl', 'hsv']),
    { name: 'external', label: 'External value', type: 'text', default: '' },
  ],
  setup(e, v, log, button) {
    e.format = v.format as typeof e.format;
    if (v.controlled) e.value = String(v.external) || { h: 215, s: 76, v: 96 };
    const entries: string[] = [];
    for (const name of ['valueInput', 'valueChange'])
      e.addEventListener(name, (event) => {
        const value = (event as CustomEvent<{ value: string }>).detail.value;
        if (v.controlled) e.value = value;
        entries.push(`${new Date().toLocaleTimeString()} ${name}: ${value}`);
        log(entries.join(' | '));
      });
    button('Clear log', () => {
      entries.length = 0;
      log('');
    });
  },
});
