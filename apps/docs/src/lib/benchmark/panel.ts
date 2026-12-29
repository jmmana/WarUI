import { createNode } from '../screen-reader-matrix-dom.js';
import { createReleaseTable, type Release } from './releases.js';
import { getResults } from './run.js';
import type { Result, Scenario, ScenarioInfo, Summary } from './types.js';

export interface PanelData {
  /** Scenarios that this page can run. */
  scenarios: readonly Scenario[];
  /** Every published scenario, also those only measured outside the browser. */
  published: readonly ScenarioInfo[];
  releases: readonly Release[];
  seed: number;
  fileName: string;
}

const getReference = (
  releases: readonly Release[],
  browser: string,
): { release: string; results: Summary[] } | undefined => {
  for (const release of [...releases].reverse()) {
    const run = release.runs?.find((entry) => entry.browser === browser);
    if (run) return { release: release.release, results: run.results };
  }
  return undefined;
};

/** The browser family used to pick the published reference. */
export function getBrowserName(userAgent: string): string {
  if (/firefox/i.test(userAgent)) return 'firefox';
  return /chrom/i.test(userAgent) ? 'chromium' : 'webkit';
}

/** The results of this browser, beside the reference when asked. */
function createResultTable(
  doc: Document,
  data: PanelData,
  results: readonly Result[],
  browser: string,
  compare: boolean,
): HTMLElement {
  const reference = compare ? getReference(data.releases, browser) : undefined;
  const heads = ['Scenario', 'Median', 'p95', '95 % interval', 'Samples', 'Notes'];
  if (reference) heads.push(`Published ${reference.release}`);
  const rows = results.map((result) => {
    const scenario = data.scenarios.find((s) => s.id === result.scenario)!;
    const published = reference?.results.find((r) => r.scenario === result.scenario);
    const cells = result.unsupported
      ? ['unsupported', '', '', '0', '']
      : [`${result.median} ${scenario.unit}`, `${result.p95}`, `${result.low} to ${result.high}`, `${result.samples}`, result.warnings?.join(', ') ?? ''];
    if (reference) cells.push(published ? `${published.median} ${scenario.unit}` : 'not measured');
    return createNode(
      doc,
      'tr',
      {},
      createNode(doc, 'th', { scope: 'row' }, scenario.title),
      ...cells.map((cell) => createNode(doc, 'td', {}, cell)),
    );
  });
  return createNode(
    doc,
    'table',
    {},
    createNode(doc, 'caption', {}, 'Results in this browser'),
    createNode(doc, 'thead', {}, createNode(doc, 'tr', {}, ...heads.map((h) => createNode(doc, 'th', { scope: 'col' }, h)))),
    createNode(doc, 'tbody', {}, ...rows),
  );
}

/** The report a reader can save and send; it follows the published schema. */
export function getReport(win: Window, data: PanelData, results: readonly Result[]) {
  return {
    schemaVersion: 1,
    seed: data.seed,
    environment: {
      browser: getBrowserName(win.navigator.userAgent),
      userAgent: win.navigator.userAgent,
      cores: win.navigator.hardwareConcurrency ?? 0,
      date: new Date().toISOString().slice(0, 10),
    },
    results,
  };
}

/** The scenario list, the runner and the published results. */
export function createBenchmarkPanel(doc: Document, data: PanelData): HTMLElement {
  const boxes = data.scenarios.map((scenario) =>
    createNode(doc, 'input', { type: 'checkbox', value: scenario.id, checked: '' }),
  );
  const iterations = createNode(doc, 'input', { type: 'number', min: '1', max: '100', value: '5' });
  const compare = createNode(doc, 'input', { type: 'checkbox', checked: '' });
  const run = createNode(doc, 'button', { type: 'button' }, 'Run in this browser');
  const save = createNode(doc, 'button', { type: 'button', disabled: '' }, 'Export results');
  const status = createNode(doc, 'p', { role: 'status' }, 'Not run yet.');
  const output = createNode(doc, 'div', { style: 'overflow-x:auto' });
  const host = createNode(doc, 'div', { style: 'block-size:20rem;overflow:hidden' });
  let results: Result[] = [];
  const win = doc.defaultView!;
  const show = (): void => {
    if (results.length)
      output.replaceChildren(createResultTable(doc, data, results, getBrowserName(win.navigator.userAgent), compare.checked));
  };
  compare.addEventListener('change', show);
  run.addEventListener('click', async () => {
    const chosen = data.scenarios.filter((_, at) => boxes[at]!.checked);
    const count = Math.max(1, Math.min(100, Math.floor(Number(iterations.value)) || 1));
    run.disabled = save.disabled = true;
    try {
      results = await getResults(chosen, {
        host,
        iterations: count,
        seed: data.seed,
        onProgress: (scenario, done) => {
          status.textContent = `${scenario.title}: sample ${done + 1} of ${count}`;
        },
      });
      status.textContent = `Finished ${results.length} scenarios.`;
      save.disabled = !results.length;
      show();
    } catch (error) {
      status.textContent = `The run failed: ${(error as Error).message}`;
    }
    run.disabled = false;
  });
  save.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(getReport(win, data, results), null, 2)], { type: 'application/json' });
    const link = createNode(doc, 'a', { download: data.fileName, href: URL.createObjectURL(blob) });
    link.click();
    URL.revokeObjectURL(link.href);
  });
  const label = (input: HTMLElement, text: string) =>
    createNode(doc, 'label', { style: 'display:block' }, input, ` ${text}`);
  const browsers = [...new Set(data.releases.flatMap((r) => r.runs?.map((entry) => entry.browser) ?? []))];
  return createNode(
    doc,
    'div',
    { style: 'min-inline-size:0;max-inline-size:100%' },
    createNode(
      doc,
      'fieldset',
      {},
      createNode(doc, 'legend', {}, 'Scenarios'),
      ...data.scenarios.map((s, at) => label(boxes[at]!, `${s.title}: ${s.workload}`)),
    ),
    label(iterations, 'Iterations'),
    label(compare, 'Compare with published reference'),
    run,
    ' ',
    save,
    status,
    output,
    host,
    createNode(
      doc,
      'div',
      { style: 'overflow-x:auto', tabindex: '0', role: 'region', 'aria-label': 'Published results' },
      ...browsers.map((browser) => createReleaseTable(doc, data.published, data.releases, browser)),
    ),
  );
}
