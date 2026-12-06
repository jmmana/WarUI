import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

const FEATURE_SIZES: Record<string, { kb: string; imports: string }> = {
  core: {
    kb: '4.2 kB gzip',
    imports: "import '@warlockcode/warui/components/copy-button';",
  },
  'core+adapters': {
    kb: '4.9 kB gzip',
    imports:
      "import { flatRowCopyAdapter } from '@warlockcode/warui/components/copy-button';",
  },
  'core+ssr+testing': {
    kb: '5.8 kB gzip',
    imports:
      "import { renderCopyButtonToString, warCopyTestUtils } from '@warlockcode/warui/components/copy-button';",
  },
};

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F11',
    title: 'Lazy loading and bundlers',
    description:
      'Supports per-component entrypoints, tight sideEffects metadata for tree-shaking, dynamic import() lazy loading, and CDN usage so basic instances add minimal weight.',
    expectedBehavior:
      'Selecting feature subsets updates the estimated gzip bundle footprint and import snippet.',
    controls: [
      choice('features', 'Features', 'core', Object.keys(FEATURE_SIZES)),
    ],
    api: [
      {
        kind: 'module',
        name: "import('@warlockcode/warui/components/copy-button'), sideEffects",
        description:
          'Tree-shakeable per-component module entrypoint and dynamic lazy import.',
      },
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const key = String(state.features);
      const entry = FEATURE_SIZES[key] ?? FEATURE_SIZES.core;
      copyButton(target, 'Copy import statement', [
        ['value', entry?.imports ?? ''],
      ]);
      const pre = doc.createElement('pre');
      pre.textContent = `Bundle preset: ${key}\nEstimated size: ${entry?.kb ?? ''}\nImport: ${entry?.imports ?? ''}`;
      target.append(pre);
    },
  },
  (frame) =>
    frame === 'html'
      ? `const mod = await import('@warlockcode/warui/components/copy-button');`
      : copyButtonSource(frame, 'Copy import statement', [
          ['value', "import '@warlockcode/warui/components/copy-button';"],
        ]),
);
