import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

const featureBundles = {
  'chip-only': {
    entry: '@warlockcode/warui/components/chip/war-chip.js',
    modules: ['war-chip.js', 'chip-color.js'],
  },
  'chip+group': {
    entry: '@warlockcode/warui/components/chip/war-chip-group.js',
    modules: ['war-chip.js', 'war-chip-group.js'],
  },
  'chip+input+adapters': {
    entry: '@warlockcode/warui/components/chip/war-chip-input.js',
    modules: ['war-chip.js', 'war-chip-input.js', 'framework.js'],
  },
} as const;

export default chipExample(
  {
    featureId: 'CHIP-A08-F11',
    title: 'Lazy loading and bundlers',
    description:
      'Per-component entrypoints and tight sideEffects rules let bundlers tree-shake unused chip features (group, input, adapters) and load only what a page imports via dynamic import().',
    expectedBehavior:
      'Choosing a feature set updates the tree-shakeable entrypoint and loaded module readout.',
    controls: [
      choice('features', 'Feature set', 'chip-only', [
        'chip-only',
        'chip+group',
        'chip+input+adapters',
      ]),
    ],
    api: [
      {
        kind: 'module',
        name: 'import(), sideEffects',
        description:
          'Tree-shakeable per-feature ES modules under @warlockcode/warui/components/chip/*.',
      },
    ],
    async render(target, { features }) {
      const doc = target.ownerDocument;
      const spec =
        featureBundles[String(features) as keyof typeof featureBundles];
      const el = chip(doc, '', [
        ['label', String(features)],
        ['variant', 'suggestion'],
      ]);
      target.append(row(doc, el));
      await (el as { updateComplete?: Promise<unknown> }).updateComplete;
      target.append(
        readout(doc, `entrypoint: ${spec.entry}`),
        readout(
          doc,
          `modules: ${spec.modules.join(', ')} | registered: war-chip=${String(Boolean(customElements.get('war-chip')))}`,
        ),
      );
    },
  },
  (frame) => {
    const base = chipSource(frame, '', [
      ['label', 'Lazy chip'],
      ['variant', 'suggestion'],
    ]);
    return frame === 'html'
      ? `// await import('@warlockcode/warui/components/chip/war-chip.js');\n${base}`
      : base;
  },
);
