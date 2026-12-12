import { selectCreateDiagnostics } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F24',
  'Dev-mode diagnostics stripped in production',
  'Warnings in dev; the production variant is silent.',
  {
    attributes: [['label', 'Dev-mode diagnostics stripped in production']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const d = selectCreateDiagnostics(true);
        d.check({ value: '5', values: [5] });
        const p = selectCreateDiagnostics(false);
        p.check({});
        return JSON.stringify([d.warnings, p.warnings]);
      })(),
  },
);
