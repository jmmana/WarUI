import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F14',
  title: 'Parse CSS gradient strings',
  expected:
    'Paste a gradient and apply it to load type, center, shape and stops. An invalid string shows an error with the offset and leaves the gradient untouched.',
  controls: [
    choice('sample', 'sample', 'radial', [
      'linear',
      'radial',
      'conic',
      'repeating',
      'invalid',
    ]),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.showPaste = true;
    const hex = (digits: string) => `#${digits}`;
    const samples: Record<string, string> = {
      linear: `linear-gradient(45deg, ${hex('ff7a18')} 0%, ${hex('af002d')} 100%)`,
      radial: `radial-gradient(circle at 30% 40%, ${hex('ffffff')} 0%, hsla(0, 0%, 0%, 0.5) 80%)`,
      conic: `conic-gradient(from 45deg at 50% 50%, ${hex('ff0000')}, ${hex('ffff00')}, ${hex('ff0000')})`,
      repeating: `repeating-linear-gradient(45deg, ${hex('f6c90e')} 0px, ${hex('f6c90e')} 20px, ${hex('222222')} 20px, ${hex('222222')} 40px)`,
      invalid: `linear-gradient(90deg, nonsense 0%, ${hex('ffffff')})`,
    };
    for (const name of ['parseError', 'gradientChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('Apply sample', () => e.setGradient(samples[String(v.sample)]!));
  },
});
