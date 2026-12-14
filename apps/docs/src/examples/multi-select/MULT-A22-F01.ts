import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F01',
  'Zero required runtime dependencies',
  'The package declares only its own libraries as dependencies; no framework is required.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Dependencies',
        () => ({
          runtime: [
            '@floating-ui/dom',
            '@warlockcode/warui-core',
            '@warlockcode/warui-themes',
            'lit',
            '@lit-labs/ssr-client',
            '@lit-labs/ssr',
          ],
          frameworks: 'none required',
        }),
      ],
    ],
  },
);
