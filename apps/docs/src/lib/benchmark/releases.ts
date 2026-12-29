import { createNode } from '../screen-reader-matrix-dom.js';
import { getRegressions } from './compare.js';
import type { ScenarioInfo, Summary } from './types.js';

export interface Release {
  release: string;
  /** Why there are no numbers; absent when the release was measured. */
  note?: string;
  runs?: {
    browser: string;
    results: Summary[];
  }[];
}

const getRun = (release: Release, browser: string): Summary[] | undefined =>
  release.runs?.find((run) => run.browser === browser)?.results;

/** One cell: the number with a bar beside it, or why there is none. */
function createCell(
  doc: Document,
  release: Release,
  result: Summary | undefined,
  highest: number,
  worse: boolean,
): HTMLElement {
  if (!result?.samples)
    return createNode(doc, 'td', {}, release.note ?? 'not measured');
  const share = Math.round((result.median / highest) * 100);
  return createNode(
    doc,
    'td',
    {},
    `${result.median} (p95 ${result.p95}, n=${result.samples})`,
    worse ? ' regression' : '',
    createNode(doc, 'div', {
      'aria-hidden': 'true',
      style: `inline-size:${share}%;block-size:0.4rem;background:currentColor`,
    }),
  );
}

/** The published numbers of one browser: a table whose bars are the chart. */
export function createReleaseTable(
  doc: Document,
  scenarios: readonly ScenarioInfo[],
  releases: readonly Release[],
  browser: string,
): HTMLElement {
  const worse = new Set<string>();
  let before: Summary[] | undefined;
  for (const release of releases) {
    const after = getRun(release, browser);
    if (!after) continue;
    for (const found of getRegressions(scenarios, before ?? [], after))
      worse.add(`${release.release} ${found.scenario}`);
    before = after;
  }
  const rows = scenarios.map((scenario) => {
    const results = releases.map((release) =>
      getRun(release, browser)?.find((r) => r.scenario === scenario.id),
    );
    const highest = Math.max(1e-9, ...results.map((r) => r?.median ?? 0));
    return createNode(
      doc,
      'tr',
      {},
      createNode(doc, 'th', { scope: 'row' }, `${scenario.title} (${scenario.unit})`),
      ...releases.map((release, at) =>
        createCell(doc, release, results[at], highest, worse.has(`${release.release} ${scenario.id}`)),
      ),
    );
  });
  return createNode(
    doc,
    'table',
    {},
    createNode(doc, 'caption', {}, `Published results per release, ${browser} (lower is better)`),
    createNode(
      doc,
      'thead',
      {},
      createNode(
        doc,
        'tr',
        {},
        createNode(doc, 'th', { scope: 'col' }, 'Scenario'),
        ...releases.map((r) => createNode(doc, 'th', { scope: 'col' }, r.release)),
      ),
    ),
    createNode(doc, 'tbody', {}, ...rows),
  );
}
