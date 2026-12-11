import type { WarButton } from './war-button.js';
import { wcagContrast } from './button-colors.js';

export type WarButtonVerificationStatus = 'pending' | 'pass' | 'fail' | 'known-issue';
export interface WarButtonVerificationRecord {
  scenarioId: string;
  target: string;
  browser: string;
  pattern: string;
  status: WarButtonVerificationStatus;
  atVersion: string | null;
  browserVersion: string | null;
  os: string;
  verifiedAt: string | null;
  release: string | null;
  expected: string;
  observed: string | null;
  steps: readonly string[];
  issue: string | null;
}

/** Pending rows never masquerade as executed assistive-technology checks. */
export function warButtonFilterVerification(
  rows: readonly WarButtonVerificationRecord[],
  filters: Partial<Pick<WarButtonVerificationRecord, 'target' | 'browser' | 'pattern' | 'status'>>,
): WarButtonVerificationRecord[] {
  return rows.filter((row) => Object.entries(filters).every(([key, value]) =>
    !value || row[key as keyof WarButtonVerificationRecord] === value));
}

/** Ordered release history handles major boundaries without guessing minor counts. */
export function warButtonVerificationStale(
  row: WarButtonVerificationRecord,
  minorReleases: readonly string[],
  current: string,
): boolean {
  const verified = row.release ? minorReleases.indexOf(row.release) : -1;
  const latest = minorReleases.indexOf(current);
  return verified < 0 || latest < 0 || latest - verified > 2;
}

export function warButtonValidateVerification(row: WarButtonVerificationRecord): string[] {
  const errors: string[] = [];
  if (!row.scenarioId || !row.steps.length || !row.expected) errors.push('A scenario needs an id, steps and expectation.');
  if (row.status !== 'pending' && (!row.atVersion || !row.browserVersion || !row.os || !row.verifiedAt || !row.release || !row.observed))
    errors.push('Executed rows require versions, OS, date, release and observed output.');
  if (row.verifiedAt && !Number.isFinite(Date.parse(row.verifiedAt))) errors.push('Verification date is invalid.');
  if (row.status === 'known-issue' && !/^https:\/\//u.test(row.issue ?? '')) errors.push('Known issues require a public HTTPS tracker link.');
  return errors;
}

export const warButtonSnapshotVariants = ['solid', 'outline', 'soft', 'ghost', 'link'] as const;
export const warButtonSnapshotSizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export const warButtonSnapshotStates = ['rest', 'hover', 'focus', 'active', 'disabled', 'loading'] as const;
export const warButtonSnapshotThemes = ['light', 'dark', 'high-contrast', 'forced-colors'] as const;
export const warButtonSnapshotPolicy = { maxDiffPixelRatio: 0.001, testMode: true, baselineUpdate: 'explicit-only' } as const;
export function warButtonSnapshotMatrix() {
  return warButtonSnapshotThemes.flatMap((theme) => warButtonSnapshotVariants.flatMap((variant) =>
    warButtonSnapshotSizes.flatMap((size) => warButtonSnapshotStates.map((state) => ({
      id: `${theme}/${variant}/${size}/${state}`, theme, variant, size, state,
      status: 'pending' as const, baseline: null,
    })))));
}

/** Accepts resolved opaque sRGB triplets; callers must composite transparency first. */
export function warButtonCheckContrast(
  foreground: readonly [number, number, number],
  background: readonly [number, number, number],
  kind: 'text' | 'focus' = 'text',
) {
  if ([...foreground, ...background].some((value) => !Number.isFinite(value) || value < 0 || value > 255))
    throw new Error('Contrast requires finite sRGB channels from 0 to 255.');
  const ratio = wcagContrast(foreground, background);
  const required = kind === 'text' ? 4.5 : 3;
  return { ratio, required, passes: ratio >= required };
}

export function warButtonMeasureTarget(control: HTMLElement, minimum = 24) {
  const { width, height } = control.getBoundingClientRect();
  return { width, height, minimum, status: width <= 0 || height <= 0 ? 'unmeasured' : width >= minimum && height >= minimum ? 'pass' : 'fail' };
}

export interface WarButtonAxeResult {
  violations: readonly { id: string; impact?: string | null; description: string }[];
  incomplete?: readonly unknown[];
}
export interface WarButtonAxeEngine {
  run(context: Element, options: { rules: Record<string, { enabled: boolean }> }): Promise<WarButtonAxeResult>;
}
export const warButtonAxePolicy = { disabledRules: {}, failureImpacts: ['serious', 'critical'] } as const;
/** Inject a locally bundled axe-core instance. No network or telemetry is added. */
export async function warButtonRunAxe(root: Element, engine: WarButtonAxeEngine) {
  const result = await engine.run(root, { rules: {} });
  return { ...result, passes: !result.violations.some((violation) =>
    violation.impact === 'serious' || violation.impact === 'critical') };
}

export const warButtonCoverageThresholds = { statements: 98, branches: 95, functions: 98, lines: 98 } as const;
export function warButtonCheckCoverage(metrics: Partial<Record<keyof typeof warButtonCoverageThresholds, number>>) {
  return Object.entries(warButtonCoverageThresholds).map(([metric, threshold]) => {
    const value = metrics[metric as keyof typeof warButtonCoverageThresholds];
    return { metric, threshold, value: value ?? null, passes: value !== undefined && Number.isFinite(value) && value >= threshold && value <= 100 };
  });
}

/** Uses the document for portal menus; never fabricates browser default key activation. */
export async function warButtonOpenMenuAndSelect(
  button: WarButton,
  name: string,
  method: 'click' | 'Enter' | ' ' | 'ArrowDown' | 'ArrowUp' = 'click',
  activate?: (control: HTMLElement, key: string) => Promise<void>,
): Promise<void> {
  await button.updateComplete;
  const control = button.shadowRoot?.querySelector<HTMLElement>('[part=base]');
  if (!control || button.disabled) throw new Error('Menu trigger is missing or disabled.');
  if (method === 'click') control.click();
  else if (activate) await activate(control, method);
  else throw new Error('Keyboard opening requires a browser keyboard driver.');
  await new Promise((resolve) => setTimeout(resolve, 0));
  await button.updateComplete;
  const menu = button.ownerDocument.getElementById(control.getAttribute('aria-controls') ?? '');
  if (control.getAttribute('aria-haspopup') !== 'menu' || control.getAttribute('aria-expanded') !== 'true' || !menu)
    throw new Error('Open menu must expose haspopup=menu, expanded=true and a valid controls id.');
  const items = [...menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
  const label = (item: HTMLElement) => item.getAttribute('aria-label') ?? item.textContent?.trim() ?? '';
  const item = items.find((candidate) => label(candidate) === name);
  if (!item) throw new Error(`Menu item "${name}" not found. Available: ${items.map(label).join(', ') || '(none)'}.`);
  item.click();
  await button.updateComplete;
  if (control.getAttribute('aria-expanded') !== 'false' || button.shadowRoot?.activeElement !== control)
    throw new Error('Selecting a menu item must close the menu and restore trigger focus.');
}
