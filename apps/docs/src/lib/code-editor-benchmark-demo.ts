import data from '../data/code-editor-benchmarks.json';
import manifest from '../data/code-editor-benchmark-scenarios.json';
import { createBenchmarkPanel } from './benchmark/panel.js';
import type { Release } from './benchmark/releases.js';
import type { ScenarioInfo } from './benchmark/types.js';
import { getScenarios } from './code-editor-benchmark.js';
import { codeEditorSources } from './code-editor-example.js';
import type { Example } from './examples.js';
import { createNode } from './screen-reader-matrix-dom.js';

const scenarios = manifest.scenarios as ScenarioInfo[];

const READING = [
  `Method: each scenario runs once to warm up and then the asked number of times, on generated SQL with seed ${manifest.seed}. The table gives the median, the 95th percentile, the number of samples and a 95 % interval of the median.`,
  `Reference device of the published numbers: ${data.device}`,
  'Compare medians only between runs of the same browser on the same device. A change is flagged as a regression when the median grows past the limit of the scenario and the two intervals do not overlap.',
  'A release without numbers says why. No number on this page is an estimate.',
];

const example: Example = {
  featureId: 'CODE-A20-F26',
  title: 'Reproducible benchmarks',
  description: 'Run the code editor workloads in this browser and compare them with the published results.',
  expectedBehavior: 'Progress is announced while the chosen scenarios run; results can be exported. A hidden tab or a high variance is flagged and a measure the browser cannot take says unsupported.',
  element: 'war-code-editor',
  status: 'stable',
  controls: [],
  sources: codeEditorSources(),
  async render(target) {
    await import('@warlockcode/warui/components/code-editor/war-code-editor');
    const doc = target.ownerDocument;
    const panel = createBenchmarkPanel(doc, {
      scenarios: getScenarios(scenarios),
      published: [...scenarios, manifest.bundle as ScenarioInfo],
      releases: data.releases as Release[],
      seed: manifest.seed,
      fileName: 'code-editor-benchmark.json',
    });
    const raw = createNode(
      doc,
      'details',
      {},
      createNode(doc, 'summary', {}, 'Raw published data'),
      createNode(doc, 'pre', { tabindex: '0', style: 'max-block-size:20rem;overflow:auto' }, JSON.stringify(data, null, 2)),
    );
    target.replaceChildren(panel, ...READING.map((text) => createNode(doc, 'p', {}, text)), raw);
  },
};

export default example;
