import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F21',
  title: 'Live theme builder with export',
  expected:
    'Edits update the preview live, the audit flags failing pairs, and exports re-import to the same theme.',
  controls: [
    textControl('surface', 'surface', '#ffffff'),
    textControl('text', 'text', '#1a1a1a'),
    textControl('border', 'border', '#767676'),
    choice('format', 'export format', 'json', [
      'css',
      'json',
      'js',
      'tailwind',
    ]),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue', 'alpha'];
    e.tokens = {
      surface: String(v.surface),
      text: String(v.text),
      border: String(v.border),
      radius: '6px',
    };
    void e.updateComplete.then(() => {
      const out = e.exportTheme(v.format as 'css' | 'json' | 'js' | 'tailwind');
      const audit = e
        .auditTheme()
        .map((a) => `${a.pair} ${a.ratio} ${a.pass ? 'pass' : 'FAIL'}`)
        .join('; ');
      log(`${audit}\n${out}`);
    });
    button('Re-import', () => e.importTheme(e.exportTheme('css')));
  },
});
