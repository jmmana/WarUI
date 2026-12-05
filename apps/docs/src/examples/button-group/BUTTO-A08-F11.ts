import {
  buttonGroupExample,
  choice,
  valuedGroup,
  valuedSource,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['Basic', 'basic'],
  ['Lazy', 'lazy'],
];

const featureBundles = {
  'group-only': {
    entry: '@warlockcode/warui/components/button-group/war-button-group.js',
    modules: [
      'war-button-group.js',
      'group-layout.js',
      'group-selection.js',
      'group-behaviour.js',
    ],
  },
  'group+buttons': {
    entry: '@warlockcode/warui/components/button-group/war-button-group.js',
    modules: ['war-button-group.js', 'war-button.js'],
  },
  'group+framework+testing': {
    entry: '@warlockcode/warui/components/button-group/exports.js',
    modules: [
      'war-button-group.js',
      'button-group-framework.js',
      'button-group-testing.js',
    ],
  },
} as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F11',
    title: 'Lazy loading and bundlers',
    description:
      'Per-component entrypoints and tight sideEffects rules let bundlers tree-shake unused framework adapters and testing helpers and load only what a page imports via dynamic import().',
    expectedBehavior:
      'Choosing a feature set updates the tree-shakeable entrypoint and loaded module readout.',
    controls: [
      choice('features', 'Feature set', 'group-only', [
        'group-only',
        'group+buttons',
        'group+framework+testing',
      ]),
    ],
    api: [
      {
        kind: 'module',
        name: 'import(), sideEffects',
        description:
          'Tree-shakeable per-feature ES modules under @warlockcode/warui/components/button-group/*.',
      },
    ],
    async render(target, { features }) {
      const doc = target.ownerDocument;
      const spec =
        featureBundles[String(features) as keyof typeof featureBundles];
      const group = valuedGroup(doc, items, [
        ['label', String(features)],
        ['mode', 'single'],
        ['value', 'basic'],
      ]);

      target.append(group);
      await (group as { updateComplete?: Promise<unknown> }).updateComplete;

      const entryLine = doc.createElement('output');
      entryLine.style.display = 'block';
      entryLine.style.marginBlockStart = '0.5rem';
      entryLine.textContent = `entrypoint: ${spec.entry}`;

      const modulesLine = doc.createElement('output');
      modulesLine.style.display = 'block';
      modulesLine.style.marginBlockStart = '0.25rem';
      modulesLine.textContent = `modules: ${spec.modules.join(', ')} | registered: war-button-group=${String(Boolean(customElements.get('war-button-group')))}`;

      target.append(entryLine, modulesLine);
    },
  },
  (frame) => {
    const base = valuedSource(frame, items, [
      ['label', 'Lazy group'],
      ['mode', 'single'],
    ]);
    return frame === 'html'
      ? `// await import('@warlockcode/warui/components/button-group/war-button-group.js');\n${base}`
      : base;
  },
);
