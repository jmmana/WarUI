import { selectCreateDiagnostics } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F13',
  'Production stripping of dev diagnostics',
  'The production variant never collects a warning.',
  {
    attributes: [['label', 'Production stripping of dev diagnostics']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const dev = selectCreateDiagnostics(true);
        const prod = selectCreateDiagnostics(false);
        dev.check({});
        prod.check({});
        return `dev ${dev.warnings.length}, prod ${prod.warnings.length}`;
      })(),
  },
);
