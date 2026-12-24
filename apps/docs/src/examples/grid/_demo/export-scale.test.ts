// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unpackXlsx } from '../../../../../../packages/core/src/grid/xlsx-test-helpers.js';
import example from '../GRID-A20-F08.js';

const blobs: Blob[] = [];
let create: typeof URL.createObjectURL;

beforeEach(() => {
  create = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (blob) => (blobs.push(blob as Blob), 'blob:x');
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockReturnValue();
});

afterEach(() => {
  URL.createObjectURL = create;
  vi.restoreAllMocks();
  blobs.length = 0;
  document.body.replaceChildren();
});

const press = (target: HTMLElement, label: string) =>
  [...target.querySelectorAll('button')]
    .find((button) => button.textContent?.trim() === label)!
    .click();

describe('grid export with 10,000 rows (issue 3795)', () => {
  it('writes every row to CSV and to a typed workbook', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    example.render(target);

    press(target, 'Export CSV');
    const lines = (await blobs[0]!.text()).trim().split(/\r?\n/u);
    expect(lines).toHaveLength(10_001);
    expect(lines[1]).toContain(',2026-11-01 08:00:00');

    press(target, 'Export XLSX');
    await vi.waitFor(() => expect(blobs).toHaveLength(2), { timeout: 20_000 });
    const parts = unpackXlsx(new Uint8Array(await blobs[1]!.arrayBuffer()));
    const sheet = parts['xl/worksheets/sheet1.xml']!;
    expect(sheet.match(/<row /gu)).toHaveLength(10_001);
    // Numbers are numeric cells; dates are numbers with a date format.
    expect(sheet).toMatch(
      /<c r="B2"(?![^>]*t="(?:s|inlineStr)")[^>]*><v>0\.25</u,
    );
    expect(sheet).toMatch(/<c r="D2"[^>]*s="\d+"[^>]*><v>46327\./u);
  }, 30_000);
});
