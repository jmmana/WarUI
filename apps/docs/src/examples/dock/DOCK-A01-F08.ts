import type { Example } from '../../lib/examples.js';
import {
  type SizeSpec,
  collapse,
  expand,
  parseSize,
  resolveSizes,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { type SizeSpec, collapse, expand, parseSize, resolveSizes, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const specs = input as SizeSpec[];\n  return {\n    available1000: resolveSizes(specs, 1000),\n    available500: resolveSizes(specs, 500),\n    parsed: parseSize('240px'),\n    expandedLast: expand(specs[3] as SizeSpec),\n    allCollapsed: resolveSizes(specs.map((s) => collapse(s)), 1000),\n  };\n}\n";

const initial: unknown = [
  {
    value: 200,
    unit: 'px',
  },
  {
    value: 1,
    unit: 'fr',
    maxSize: 300,
  },
  {
    value: 2,
    unit: 'fr',
  },
  {
    value: 1,
    unit: 'fr',
    collapsed: true,
  },
];

function run(input: unknown): unknown {
  const specs = input as SizeSpec[];
  return {
    available1000: resolveSizes(specs, 1000),
    available500: resolveSizes(specs, 500),
    parsed: parseSize('240px'),
    expandedLast: expand(specs[3] as SizeSpec),
    allCollapsed: resolveSizes(
      specs.map((s) => collapse(s)),
      1000,
    ),
  };
}

export default {
  featureId: 'DOCK-A01-F08',
  title: 'Size Units and Min/Max Constraints',
  description:
    'Child sizes may be fixed pixels or fractional shares, with min, max and collapsed state resolved against the available space.',
  expectedBehavior:
    'Run resolves the sizes in pixels for a 1000px container: the px child is fixed, fr children share the rest within min/max, and a collapsed child takes zero.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveSizes',
      type: '(specs: SizeSpec[], available: number) => number[]',
      description:
        'Resolves px and fr sizes honoring minSize, maxSize and collapsed.',
    },
    {
      kind: 'Function',
      name: 'parseSize',
      type: '(input) => { value, unit }',
      description: 'Parses "240px" or "1.5fr".',
    },
    {
      kind: 'Function',
      name: 'collapse / expand',
      type: '(spec) => SizeSpec',
      description: 'Toggle the collapsed flag.',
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
    lab(target, { input: initial, run });
  },
} satisfies Example;
