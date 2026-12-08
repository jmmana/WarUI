import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nc.rows[0]!.name = 'An extraordinarily long name that would stretch the column far too much';\nlet factor: number | undefined = 2;\nc.demo.toggle('Ignore outliers', true, (on) => (factor = on ? 2 : undefined));\nc.demo.button('Autosize Name', () => c.layout.autosize(['name'], (id) => c.textWidth(id, 'cells', factor)));";

export default {
  featureId: 'GRID-A08-F39',
  title: 'Outlier-aware autosize',
  description:
    'Data-based sizing can exclude extreme measurements under a documented threshold policy. Optional header inclusion and spare-width distribution apply after sampled measurement.',
  expectedBehavior:
    "Excluding the fixture's outlier yields a smaller width within the configured bounds.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'autosizeOutliers',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'outlierFactor',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'expandAutosizedColumns',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const c = mountColumnDemo(target);
    c.rows[0]!.name =
      'An extraordinarily long name that would stretch the column far too much';
    let factor: number | undefined = 2;
    c.demo.toggle(
      'Ignore outliers',
      true,
      (on) => (factor = on ? 2 : undefined),
    );
    c.demo.button('Autosize Name', () =>
      c.layout.autosize(['name'], (id) => c.textWidth(id, 'cells', factor)),
    );
  },
} satisfies Example;
