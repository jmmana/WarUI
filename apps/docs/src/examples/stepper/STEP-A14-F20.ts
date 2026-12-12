import { warStepperMigrate } from '@warlockcode/warui';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A14-F20', 'Migration Guide with Deprecation Shims', 'Convert a legacy config and list coded deprecation warnings.', {
  setup: ({ log, button }) => {
    const legacy = { activeIndex: 1, strict: true, vertical: true, mystery: 1 };
    const run = (shim: boolean) => {
      const r = warStepperMigrate(legacy, shim);
      log(`config ${JSON.stringify(r.config)}`);
      for (const w of r.warnings) log(`- ${w}`);
      if (r.unknown.length) log(`unsupported: ${r.unknown.join(', ')}`);
      if (r.manual.length) log(`manual review: ${r.manual.join(', ')}`);
    };
    button('Shim on', () => run(true));
    button('Shim off (strict)', () => run(false));
  },
  code: 'const { config, warnings } = warStepperMigrate(legacy, true);',
});
