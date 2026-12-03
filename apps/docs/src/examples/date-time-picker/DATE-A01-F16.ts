import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F16',
  title: 'Pluggable date adapter interface',
  description:
    'The picker talks to a date library only through WarDateAdapter: name, isValid, toInstant and fromInstant.',
  expectedBehavior:
    'Running the conformance suite on the native adapter passes every check. A custom adapter that returns wrong values fails named checks, and an adapter missing a method throws a descriptive error naming the missing members. setDefaultAdapter applies globally and an instance adapter overrides it.',
  controls: [],
  api: [
    {
      kind: 'Interface',
      name: 'WarDateAdapter',
      type: '{ name, isValid, toInstant, fromInstant }',
      description: 'The adapter contract.',
    },
    {
      kind: 'Function',
      name: 'runAdapterConformance(adapter)',
      type: '(adapter) => { name, passed }[]',
      description: 'The published conformance suite.',
    },
    {
      kind: 'Function',
      name: 'setDefaultAdapter(adapter)',
      type: '(adapter) => void',
      description: 'Global default; the adapter property overrides it.',
    },
  ],
  attributes: [['value-type', 'adapter']],
  script:
    "import { runAdapterConformance, nativeDateAdapter } from '@warlockcode/warui-core';\nconsole.table(runAdapterConformance(nativeDateAdapter));",
  async setup(h) {
    const core = await import('@warlockcode/warui-core');
    const run = (name: string, adapter: unknown) => {
      try {
        core.assertAdapter(adapter);
        for (const r of core.runAdapterConformance(adapter))
          h.log(
            `${name}: ${r.passed ? 'pass' : 'FAIL'} - ${r.name}${r.detail ? ` (${r.detail})` : ''}`,
          );
      } catch (error) {
        h.log(`${name}: ${(error as Error).message}`);
      }
    };
    h.button('Check the native adapter', () =>
      run('native', core.nativeDateAdapter),
    );
    h.button('Check an adapter that is wrong', () =>
      run('wrong', {
        ...core.nativeDateAdapter,
        name: 'wrong',
        fromInstant: () => new Date(1),
      }),
    );
    h.button('Check an adapter missing a method', () =>
      run('incomplete', { name: 'incomplete', isValid: () => true }),
    );
  },
});
