import type { WarAccordion } from './war-accordion.js';
import { settleAll, triggerOf, focusedValue } from './accordion-devtools-suite.js';

export type WarAccordionSuiteName = 'unit' | 'interaction' | 'visual' | 'axe';

export type WarAccordionCellStatus = 'pass' | 'fail' | 'none';

export interface WarAccordionCiArtifact {
  browser: string;
  engine: 'chromium' | 'firefox' | 'webkit';
  version: string;
  suite: WarAccordionSuiteName;
  passed: number;
  failed: number;
  date: string;
  /** Tracked issue URL for a known limitation. */
  limitation?: { note: string; issue: string };
}

export interface WarAccordionMatrixCell {
  suite: WarAccordionSuiteName;
  status: WarAccordionCellStatus;
  /** Text label so status never relies on colour alone. */
  label: 'Pass' | 'Fail' | 'No data';
  passed: number;
  failed: number;
  date?: string;
  limitation?: { note: string; issue: string };
}

export interface WarAccordionMatrixRow {
  browser: string;
  engine: WarAccordionCiArtifact['engine'];
  version: string;
  cells: WarAccordionMatrixCell[];
}

export interface WarAccordionSupportMatrix {
  rows: WarAccordionMatrixRow[];
  stale: boolean;
}

const suites: WarAccordionSuiteName[] = ['unit', 'interaction', 'visual', 'axe'];


/** Builds the matrix from CI artifacts only; a missing suite is reported as no data, never as a pass. */
export function createSupportMatrix(
  artifacts: readonly WarAccordionCiArtifact[],
  now: Date = new Date(),
  staleDays = 14,
): WarAccordionSupportMatrix {
  const rows = new Map<string, WarAccordionMatrixRow>();
  for (const a of artifacts) {
    if (a.limitation && !/^https?:\/\//.test(a.limitation.issue))
      throw new TypeError(`Limitation for ${a.browser} ${a.version} must link to a tracked issue`);
    const key = `${a.browser}@${a.version}`;
    const row = rows.get(key) ?? {
      browser: a.browser, engine: a.engine, version: a.version,
      cells: suites.map((suite) => ({ suite, status: 'none' as const, label: 'No data' as const, passed: 0, failed: 0 })),
    };
    const index = suites.indexOf(a.suite);
    const status = a.failed > 0 ? 'fail' : 'pass';
    row.cells[index] = {
      suite: a.suite, status, label: status === 'pass' ? 'Pass' : 'Fail',
      passed: a.passed, failed: a.failed, date: a.date, limitation: a.limitation,
    };
    rows.set(key, row);
  }
  const newest = Math.max(0, ...artifacts.map((a) => Date.parse(a.date)));
  return {
    rows: [...rows.values()],
    stale: artifacts.length === 0 || now.getTime() - newest > staleDays * 86_400_000,
  };
}


/** Runs get filter support matrix. */
export function getFilterSupportMatrix(
  matrix: WarAccordionSupportMatrix,
  filter: { engine?: string; suite?: WarAccordionSuiteName; limitationsOnly?: boolean },
): WarAccordionMatrixRow[] {
  return matrix.rows
    .filter((row) => !filter.engine || row.engine === filter.engine)
    .filter((row) => !filter.limitationsOnly || row.cells.some((c) => c.limitation))
    .map((row) => (filter.suite ? { ...row, cells: row.cells.filter((c) => c.suite === filter.suite) } : row));
}


/** Runs get detect browser. */
export function getDetectBrowser(userAgent: string): { engine: WarAccordionCiArtifact['engine'] | 'unknown'; browser: string; version: string; supported: boolean } {
  const pick = (re: RegExp): string => re.exec(userAgent)?.[1] ?? '0';
  if (/Firefox\//.test(userAgent)) return { engine: 'firefox', browser: 'Firefox', version: pick(/Firefox\/(\d+)/), supported: true };
  if (/Chrome\/|Chromium\/|Edg\//.test(userAgent)) return { engine: 'chromium', browser: 'Chromium', version: pick(/Chrom(?:e|ium)\/(\d+)/), supported: true };
  if (/Safari\//.test(userAgent)) return { engine: 'webkit', browser: 'WebKit', version: pick(/Version\/(\d+)/), supported: true };
  return { engine: 'unknown', browser: 'Unknown', version: '0', supported: false };
}


export interface WarAccordionSmokeResult { check: string; pass: boolean }

/** Basic expand, collapse and keyboard behaviour on a throwaway accordion. */
export async function handleAccordionSmokeTest(host: ParentNode = document.body): Promise<WarAccordionSmokeResult[]> {
  const el = document.createElement('war-accordion-list') as unknown as WarAccordion;
  el.items = ['a', 'b'].map((value) => ({ value, header: value, content: value }));
  el.testMode = true;
  (host as Element).append(el);
  await settleAll(el);
  const out: WarAccordionSmokeResult[] = [];
  try {
    el.open('a');
    await settleAll(el);
    out.push({ check: 'expand', pass: el.getExpanded().includes('a') });
    el.close('a');
    await settleAll(el);
    out.push({ check: 'collapse', pass: !el.getExpanded().includes('a') });
    const trigger = triggerOf(el, 'a');
    trigger?.focus();
    trigger?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true, cancelable: true }));
    await settleAll(el);
    out.push({ check: 'keyboard', pass: focusedValue(el) === 'b' });
  } finally {
    el.remove();
  }
  return out;
}


export interface WarAccordionPoint { x: number; y: number; time?: number }

export type WarAccordionGesture = 'tap' | 'swipe';

/** A pointer that moves more than `moveThreshold` CSS px between down and up is a swipe and must not toggle. */
export function getClassifyPointerGesture(
  down: WarAccordionPoint,
  up: WarAccordionPoint,
  { moveThreshold = 10 } = {},
): WarAccordionGesture {
  return Math.hypot(up.x - down.x, up.y - down.y) > moveThreshold ? 'swipe' : 'tap';
}


export interface WarAccordionTargetSize {
  value: string;
  width: number;
  height: number;
  /** `ok` meets `recommended`, `warn` meets only `minimum`, `fail` is below `minimum`. */
  level: 'ok' | 'warn' | 'fail';
}

/** Measures every trigger: 44px is the touch recommendation, 24px the WCAG 2.2 minimum. */
export function isTargetSizes(
  accordion: WarAccordion,
  { minimum = 24, recommended = 44 } = {},
): WarAccordionTargetSize[] {
  return accordion.getItems().flatMap((item) => {
    const trigger = item.shadowRoot?.querySelector<HTMLElement>('[part=trigger]');
    if (!trigger) return [];
    const { width, height } = trigger.getBoundingClientRect();
    const smallest = Math.min(width, height);
    return [{
      value: item.value, width, height,
      level: smallest >= recommended ? 'ok' : smallest >= minimum ? 'warn' : 'fail',
    }];
  });
}


/**
 * Simulates a touch on a trigger. A swipe dispatches the touch events but no click,
 * exactly as browsers do, so it never toggles; a tap yields one click and one toggle.
 */
export async function getSimulateTouch(
  accordion: WarAccordion,
  value: string,
  to: WarAccordionPoint = { x: 0, y: 0 },
  from: WarAccordionPoint = { x: 0, y: 0 },
): Promise<WarAccordionGesture> {
  const trigger = triggerOf(accordion, value);
  const gesture = getClassifyPointerGesture(from, to);
  trigger?.dispatchEvent(new Event('touchstart', { bubbles: true }));
  trigger?.dispatchEvent(new Event('touchend', { bubbles: true }));
  if (gesture === 'tap') trigger?.click();
  await settleAll(accordion);
  return gesture;
}
export { createSupportMatrix as buildSupportMatrix };
export { getFilterSupportMatrix as filterSupportMatrix };
export { getDetectBrowser as detectBrowser };
export { handleAccordionSmokeTest as runAccordionSmokeTest };
export { getClassifyPointerGesture as classifyPointerGesture };
export { isTargetSizes as checkTargetSizes };
export { getSimulateTouch as simulateTouch };
