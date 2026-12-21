export interface WarAccordionSelectorEntry {
  selector: string;
  kind: 'testid' | 'part' | 'attribute' | 'element';
  since: string;
  deprecated?: { since: string; replacement: string; removeIn: string };
}


/** Machine-readable public selector manifest (semver public API). */
export const WAR_ACCORDION_SELECTOR_MANIFEST: readonly WarAccordionSelectorEntry[] = [
  { selector: 'war-accordion-list', kind: 'element', since: '0.1.0' },
  { selector: 'war-accordion-item', kind: 'element', since: '0.1.0' },
  { selector: '[part="trigger"]', kind: 'part', since: '0.1.0' },
  { selector: '[part="header"]', kind: 'part', since: '0.1.0' },
  { selector: '[data-testid^="war-accordion"]', kind: 'testid', since: '0.2.0' },
  { selector: '[data-animating]', kind: 'attribute', since: '0.2.0' },
  { selector: '[data-instant]', kind: 'attribute', since: '0.2.0' },
  { selector: '[data-orientation]', kind: 'attribute', since: '0.2.0' },
  { selector: '.war-acc__btn', kind: 'part', since: '0.1.0', deprecated: { since: '0.2.0', replacement: '[part="trigger"]', removeIn: '1.0.0' } },
  { selector: '.war-acc__head', kind: 'part', since: '0.1.0', deprecated: { since: '0.2.0', replacement: '[part="header"]', removeIn: '1.0.0' } },
];



/** Runs get version parts. */
const getVersionParts = (v: string): number[] => v.split('.').map(Number);


/** Runs get at least. */
const getAtLeast = (version: string, since: string): boolean => {
  const a = getVersionParts(version);
  const b = getVersionParts(since);
  for (let i = 0; i < 3; i += 1) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
};



/** Runs get manifest at. */
export function getManifestAt(version: string): WarAccordionSelectorEntry[] {
  return WAR_ACCORDION_SELECTOR_MANIFEST.filter((entry) => getAtLeast(version, entry.since));
}


/** Runs get diff manifests. */
export function getDiffManifests(from: string, to: string): { added: string[]; deprecated: string[] } {
  const before = new Set(getManifestAt(from).map((e) => e.selector));
  return {
    added: getManifestAt(to).filter((e) => !before.has(e.selector)).map((e) => e.selector),
    deprecated: getManifestAt(to).filter((e) => e.deprecated && getAtLeast(to, e.deprecated.since) && !getAtLeast(from, e.deprecated.since)).map((e) => e.selector),
  };
}



export interface WarAccordionLintFinding {
  line: number;
  selector: string;
  kind: 'internal' | 'deprecated';
  suggestion?: string;
}


const internalClass = /['"`]([^'"`]*\.war-acc[a-z0-9_-]*[^'"`]*)['"`]/g;



/** Flags undocumented internal selectors and deprecated ones in test source (string selectors only). */
export function getLintSelectors(source: string): WarAccordionLintFinding[] {
  const findings: WarAccordionLintFinding[] = [];
  source.split('\n').forEach((text, index) => {
    for (const match of text.matchAll(internalClass)) {
      for (const cls of match[1]!.match(/\.war-acc[a-z0-9_-]*/g) ?? []) {
        const entry = WAR_ACCORDION_SELECTOR_MANIFEST.find((e) => e.selector === cls);
        findings.push({
          line: index + 1,
          selector: cls,
          kind: entry?.deprecated ? 'deprecated' : 'internal',
          suggestion: entry?.deprecated?.replacement ?? '[data-testid^="war-accordion"]',
        });
      }
    }
  });
  return findings;
}



/** Rewrites deprecated selectors inside string literals only; consumer classes sharing the prefix are untouched. */
export function getCodemodSelectors(source: string): string {
  return source.replace(internalClass, (whole, inner: string) => {
    let out = inner;
    for (const entry of WAR_ACCORDION_SELECTOR_MANIFEST)
      if (entry.deprecated)
        out = out.replace(new RegExp(`${entry.selector.replace(/\./g, '\\.')}(?![a-z0-9_-])`, 'g'), entry.deprecated.replacement);
    return whole.replace(inner, out);
  });
}



export type WarConformanceCategory = 'state' | 'keyboard' | 'a11y' | 'selectors' | 'touch';


export interface WarConformanceCheck {
  id: string;
  category: WarConformanceCategory;
  rationale: string;
  hint: string;
  run(target: WarConformanceTarget): boolean | Promise<boolean>;
}


export interface WarConformanceTarget {
  root: Element;
  triggers: HTMLElement[];
}


export interface WarConformanceResult {
  id: string;
  category: WarConformanceCategory;
  rationale: string;
  status: 'pass' | 'fail' | 'skipped';
  hint?: string;
  reason?: string;
}


export interface WarConformanceReport {
  results: WarConformanceResult[];
  passed: number;
  failed: number;
  skipped: number;
}


export interface WarConformanceOptions {
  /** Check id to the reason it is skipped; an empty reason is rejected. */
  skip?: Record<string, string>;
  category?: WarConformanceCategory;
  /** Adapter for wrappers that use another trigger element. */
  triggerSelector?: string;
}



/** Runs get deep all. */
function getDeepAll(root: ParentNode, selector: string): HTMLElement[] {
  const found = [...root.querySelectorAll<HTMLElement>(selector)];
  const own = (root as Element).shadowRoot;
  if (own) found.push(...getDeepAll(own, selector));
  for (const host of root.querySelectorAll('*'))
    if (host.shadowRoot) found.push(...getDeepAll(host.shadowRoot, selector));
  return found;
}


/** Runs get scope of. */
const getScopeOf = (el: HTMLElement): Document | ShadowRoot => el.getRootNode() as Document | ShadowRoot;


const isOpen = (t: HTMLElement): boolean => t.getAttribute('aria-expanded') === 'true';


/** Runs get settle. */
const getSettle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 20));



export const WAR_CONFORMANCE_CHECKS: readonly WarConformanceCheck[] = [
  { id: 'a11y.aria-expanded', category: 'a11y', rationale: 'Screen readers announce the open state from aria-expanded.', hint: 'Set aria-expanded on every trigger.',
    run: (t) => t.triggers.length > 0 && t.triggers.every((x) => x.hasAttribute('aria-expanded')) },
  { id: 'a11y.aria-controls', category: 'a11y', rationale: 'aria-controls links the trigger to its panel.', hint: 'Give each trigger an aria-controls that points to its panel id.',
    run: (t) => t.triggers.every((x) => { const id = x.getAttribute('aria-controls'); return Boolean(id && getScopeOf(x).getElementById(id)); }) },
  { id: 'a11y.trigger-name', category: 'a11y', rationale: 'Every control needs an accessible name.', hint: 'Add text or aria-label to the trigger.',
    run: (t) => t.triggers.every((x) => (x.getAttribute('aria-label') || x.textContent || '').trim().length > 0) },
  { id: 'a11y.heading', category: 'a11y', rationale: 'Headings let users navigate between sections.', hint: 'Wrap each trigger in a heading element or role=heading.',
    run: (t) => t.triggers.every((x) => x.closest('h1,h2,h3,h4,h5,h6,[role=heading]') !== null) },
  { id: 'state.click-toggles', category: 'state', rationale: 'Activating a trigger toggles its panel.', hint: 'Clicking the trigger must flip aria-expanded.',
    run: async (t) => { const x = t.triggers[0]; if (!x) return false; const before = isOpen(x); x.click(); await getSettle(); return isOpen(x) !== before; } },
  { id: 'keyboard.arrow-down', category: 'keyboard', rationale: 'ArrowDown moves focus to the next trigger (WAI-ARIA accordion pattern).', hint: 'Handle ArrowDown on triggers and move focus to the next trigger.',
    run: async (t) => { const [a, b] = t.triggers; if (!a || !b) return false; a.focus(); a.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true, cancelable: true })); await getSettle(); return getScopeOf(b).activeElement === b; } },
  { id: 'selectors.testids', category: 'selectors', rationale: 'Stable test ids keep end-to-end suites working.', hint: 'Render data-testid on every trigger.',
    run: (t) => t.triggers.every((x) => x.hasAttribute('data-testid')) },
  { id: 'touch.target-size', category: 'touch', rationale: 'Touch targets of 24px or more satisfy WCAG 2.2.', hint: 'Make triggers at least 24x24 CSS px.',
    run: (t) => t.triggers.every((x) => { const r = x.getBoundingClientRect(); return (r.width === 0 && r.height === 0) || Math.min(r.width, r.height) >= 24; }) },
];



/** Runs the official checks on your own component. Skips need a reason and never count as passes. */
export async function handleConformanceSuite(
  render: () => Element | Promise<Element>,
  options: WarConformanceOptions = {},
): Promise<WarConformanceReport> {
  for (const [id, reason] of Object.entries(options.skip ?? {}))
    if (!reason.trim()) throw new TypeError(`Skipping ${id} requires a reason`);
  const root = await render();
  document.body.append(root);
  const results: WarConformanceResult[] = [];
  try {
    await getSettle();
    const triggers = getDeepAll(root, options.triggerSelector ?? '[aria-expanded]');
    for (const check of WAR_CONFORMANCE_CHECKS) {
      if (options.category && check.category !== options.category) continue;
      const base = { id: check.id, category: check.category, rationale: check.rationale };
      const reason = options.skip?.[check.id];
      if (reason) { results.push({ ...base, status: 'skipped', reason }); continue; }
      const pass =
        triggers.length > 0 &&
        (await Promise.resolve(check.run({ root, triggers })).catch(() => false));
      results.push(pass ? { ...base, status: 'pass' } : { ...base, status: 'fail', hint: check.hint });
    }
  } finally {
    root.remove();
  }
  const count = (s: string) => results.filter((r) => r.status === s).length;
  return { results, passed: count('pass'), failed: count('fail'), skipped: count('skipped') };
}



/** Runs get conformance report json. */
export const getConformanceReportJson = (report: WarConformanceReport): string => JSON.stringify(report, null, 2);


/** Runs get conformance report junit. */
export function getConformanceReportJunit(report: WarConformanceReport, name = 'war-accordion-conformance'): string {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const cases = report.results.map((r) => {
    const body = r.status === 'fail' ? `<failure message="${esc(r.hint ?? '')}"/>` : r.status === 'skipped' ? `<skipped message="${esc(r.reason ?? '')}"/>` : '';
    return `  <testcase classname="${r.category}" name="${r.id}">${body}</testcase>`;
  });
  return `<testsuite name="${name}" tests="${report.results.length}" failures="${report.failed}" skipped="${report.skipped}">\n${cases.join('\n')}\n</testsuite>`;
}
export { getManifestAt as manifestAt };
export { getDiffManifests as diffManifests };
export { getLintSelectors as lintSelectors };
export { getCodemodSelectors as codemodSelectors };
export { handleConformanceSuite as runConformanceSuite };
export { getConformanceReportJson as conformanceReportJson };
export { getConformanceReportJunit as conformanceReportJunit };
