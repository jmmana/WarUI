import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `const check = kit.commands.validate(command);
// check.errors: [{ pointer, keyword, message }]`;

export default {
  featureId: 'GRID-A27-F03',
  title: 'JSON Schema validation of commands',
  description:
    'Each command is validated against a schema; errors carry a JSON pointer, keyword and message.',
  expectedBehavior:
    'Invalid commands list their errors and change nothing; column names are checked against the current columns.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'commands.validate',
      description:
        'Returns every schema error with a JSON pointer and keyword.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    let calls = 0;
    let delay = 0;
    let confirmations = 0;
    void calls;
    void delay;
    void confirmations;
    const { grid, kit } = createCommandDemo({});
    const demo = mountGridDemo(target, { grid });
    void pretty;
    const out = demo.code('Validation errors');
    const status = demo.output('Validation status', '', 'Validation');
    const check = (command: unknown) => {
      const v = kit.commands.validate(command);
      status.value = v.ok ? 'valid' : `${v.errors.length} errors`;
      out.textContent = pretty(v.errors);
    };
    demo.button('Validate unknown column', () =>
      check({ op: 'sort', columns: [{ columnId: 'nope', direction: 'asc' }] }),
    );
    demo.button('Validate extra property', () =>
      check({ op: 'clearSort', surprise: true }),
    );
    demo.button('Validate a good command', () => check({ op: 'clearSort' }));
  },
} satisfies Example;
