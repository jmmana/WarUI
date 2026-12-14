import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F20',
  title: 'Contrast-checked UI chrome with a built-in audit',
  expected:
    'The audit lists each token pair with its measured ratio, the required ratio and pass or fail as text. Pairs are measured locally; nothing leaves the device.',
  controls: [
    check('audit', 'auditContrast', true),
    choice('mode', 'contrast', 'standard', ['standard', 'high']),
    textControl('against', 'showContrastAgainst', '#ffffff'),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue'];
    e.defaultValue = { h: 220, s: 80, v: 60 };
    e.contrast = v.mode as typeof e.contrast;
    e.showContrastAgainst = String(v.against);
    e.auditContrast = Boolean(v.audit);
    const show = (
      report: readonly {
        pair: string;
        ratio: number;
        required: number;
        pass: boolean;
      }[],
    ) =>
      log(
        report
          .map(
            (r) =>
              `${r.pair} ${r.ratio}:1 needs ${r.required} ${r.pass ? 'pass' : 'FAIL'}`,
          )
          .join(' | '),
      );
    e.onContrastAudit = show;
    button('Run audit', () => show(e.runContrastAudit()));
  },
});
