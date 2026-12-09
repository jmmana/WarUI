import { fuzz, referenceStates } from '@warlockcode/warui';
import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F12',
  'Regression and diagnostics tooling',
  'Reference states, a seeded fuzzer for keys and open paths, and local diagnostics that never leave the page.',
  {
    setup: ({ drop, stage, el, button, log }) => {
      const seed = el('input', '', {
        type: 'number',
        value: '1',
        'aria-label': 'Seed',
      }) as HTMLInputElement;
      stage.append(seed);
      button('list reference states', () =>
        log(referenceStates.map((s) => s.name).join(', ')),
      );
      button('run fuzz', () => {
        void fuzz(drop, Number(seed.value), 60).then((r) =>
          log(
            r.ok
              ? `pass (seed ${r.seed}, ${r.steps} steps)`
              : `FAIL seed ${r.seed}: ${r.failure?.reason} at step ${r.failure?.step}`,
          ),
        );
      });
      button('diagnostics()', () => log(JSON.stringify(drop.diagnostics())));
    },
    code: 'const result = await fuzz(drop, 42, 100); // same seed, same run\nconsole.log(result.ok, result.failure);\nconsole.log(referenceStates.map((s) => s.name));',
  },
);
