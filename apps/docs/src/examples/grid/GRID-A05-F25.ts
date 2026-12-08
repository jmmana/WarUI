import {
  conformanceFixtures,
  referenceRunners,
  runConformance,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const report = runConformance({ myTranslator: (fixture) => runMyBackend(fixture.request).map((r) => r.id) });
console.log(report.passed, report.failed);`;

export default {
  featureId: 'GRID-A05-F25',
  title: 'Translator conformance kit',
  description:
    'Language-neutral fixtures with expected ordered IDs check every reference translator.',
  expectedBehavior:
    'Running executes the fixtures in the browser. The client evaluator passes every fixture; translators prove each fixture translates.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'runConformance',
      description:
        'Runs fixtures against named runners and returns a ConformanceReport.',
    },
    {
      kind: 'Function',
      name: 'conformanceFixtures',
      description: 'Versioned fixtures with features and expected ordered IDs.',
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
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    let category: string = '';
    const summary = demo.output('Conformance result', 'Not run', 'Conformance');
    const matrix = demo.code('Matrix');
    demo.select(
      'Category',
      [
        ['', 'All'],
        ['filter', 'filter'],
        ['sort', 'sort'],
        ['paging', 'paging'],
        ['null', 'null'],
        ['text', 'text'],
      ],
      (v) => {
        category = v;
      },
    );
    demo.button('Run in browser', () => {
      const report = runConformance(
        referenceRunners,
        (category || undefined) as never,
      );
      summary.value = `${report.passed} passed, ${report.failed} failed (${conformanceFixtures.length} fixtures, AST v${report.astVersion})`;
      matrix.textContent = report.cells
        .map(
          (c) => `${c.status.padEnd(10)} ${c.runner.padEnd(18)} ${c.fixture}`,
        )
        .join('\n');
    });
  },
} satisfies Example;
