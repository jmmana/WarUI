import { afterEach, expect, test } from 'vitest';
import { WarButton } from './war-button.js';
import { warButtonCheckContrast, warButtonCheckCoverage, warButtonFilterVerification, warButtonMeasureTarget, warButtonOpenMenuAndSelect, warButtonRunAxe, warButtonSnapshotMatrix, warButtonValidateVerification, warButtonVerificationStale, type WarButtonVerificationRecord } from './button-verification.js';

afterEach(() => document.body.replaceChildren());
const record: WarButtonVerificationRecord = {
  scenarioId: 'nvda-button', target: 'NVDA', browser: 'Firefox', pattern: 'button', status: 'pending', atVersion: null, browserVersion: null, os: 'Windows', verifiedAt: null, release: null, expected: 'Save, button', observed: null, steps: ['Focus', 'Activate'], issue: null,
};
test('A08-F21 pending evidence, filtering and release-aware staleness', () => {
  expect(warButtonValidateVerification(record)).toEqual([]);
  expect(warButtonValidateVerification({ ...record, status: 'pass' })).toHaveLength(1);
  expect(warButtonValidateVerification({ ...record, status: 'known-issue' })).toHaveLength(2);
  expect(warButtonFilterVerification([record], { target: 'JAWS' })).toEqual([]);
  expect(warButtonFilterVerification([record], { target: 'NVDA' })).toEqual([record]);
  const releases = ['1.8', '1.9', '2.0', '2.1'];
  expect(warButtonVerificationStale({ ...record, release: '1.9' }, releases, '2.1')).toBe(false);
  expect(warButtonVerificationStale({ ...record, release: '1.8' }, releases, '2.1')).toBe(true);
  expect(warButtonVerificationStale(record, releases, '2.1')).toBe(true);
});
test('A13-F13/F14 every variant size state and theme has a unique pending scenario', () => {
  const matrix = warButtonSnapshotMatrix();
  expect(matrix).toHaveLength(4 * 5 * 5 * 6);
  expect(new Set(matrix.map((row) => row.id)).size).toBe(matrix.length);
  expect(matrix.every((row) => row.status === 'pending' && row.baseline === null)).toBe(true);
});
test('A13-F14 contrast checks custom numeric colors and rejects invalid channels', () => {
  expect(warButtonCheckContrast([0, 0, 0], [255, 255, 255]).passes).toBe(true);
  expect(warButtonCheckContrast([100, 100, 100], [100, 100, 100], 'focus').passes).toBe(false);
  expect(() => warButtonCheckContrast([NaN, 0, 0], [255, 255, 255])).toThrow('finite');
});
test('A13-F16 calls local axe and fails serious violations without hiding incomplete checks', async () => {
  let context: Element | undefined;
  const result = await warButtonRunAxe(document.body, { run(root) { context = root; return Promise.resolve({ violations: [{ id: 'button-name', impact: 'critical', description: 'Missing name' }], incomplete: ['contrast'] }); } });
  expect(context).toBe(document.body);
  expect(result.passes).toBe(false);
  expect(result.incomplete).toEqual(['contrast']);
  expect((await warButtonRunAxe(document.body, { run() { return Promise.resolve({ violations: [] }); } })).passes).toBe(true);
});
test('A13-F18 absence of a layout engine is unmeasured, never a pass', () => {
  const element = document.createElement('button');
  expect(warButtonMeasureTarget(element).status).toBe('unmeasured');
  element.getBoundingClientRect = () => ({ width: 24, height: 24 } as unknown as DOMRect);
  expect(warButtonMeasureTarget(element).status).toBe('pass');
  element.getBoundingClientRect = () => ({ width: 23, height: 24 } as unknown as DOMRect);
  expect(warButtonMeasureTarget(element).status).toBe('fail');
});
test('A13-F20 missing, out of range and below-threshold coverage fails', () => {
  expect(warButtonCheckCoverage({}).every((row) => !row.passes)).toBe(true);
  expect(warButtonCheckCoverage({ statements: 98, branches: 95, functions: 98, lines: 98 }).every((row) => row.passes)).toBe(true);
  expect(warButtonCheckCoverage({ branches: 94, lines: 101 }).every((row) => !row.passes)).toBe(true);
});
async function menuFixture() {
  const button = new WarButton(); button.textContent = 'Export'; button.hasPopup = 'menu'; button.popupId = 'export-menu'; button.expanded = false;
  const menu = document.createElement('div'); menu.id = 'export-menu'; menu.setAttribute('role', 'menu');
  const item = document.createElement('button'); item.setAttribute('role', 'menuitem'); item.textContent = 'PDF'; menu.append(item);
  button.addEventListener('war-click', () => { button.expanded = !button.expanded; });
  item.addEventListener('click', () => { button.expanded = false; button.shadowRoot?.querySelector<HTMLElement>('[part=base]')?.focus(); });
  document.body.append(button, menu); await button.updateComplete; return button;
}
test('A13-F08 verifies portal menu selection and restored focus', async () => {
  await expect(warButtonOpenMenuAndSelect(await menuFixture(), 'PDF')).resolves.toBeUndefined();
});
test('A13-F08 missing items list available items; keyboard needs real driver', async () => {
  const button = await menuFixture();
  await expect(warButtonOpenMenuAndSelect(button, 'CSV')).rejects.toThrow('Available: PDF');
  await expect(warButtonOpenMenuAndSelect(button, 'PDF', 'Enter')).rejects.toThrow('keyboard driver');
});
