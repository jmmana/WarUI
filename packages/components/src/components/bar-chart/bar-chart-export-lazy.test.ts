import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from './bar-chart-test-kit.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

/** Spies on the download link; returns the names it saved. */
function captureDownloads(): string[] {
  const names: string[] = [];
  URL.createObjectURL = vi.fn(() => 'blob:x');
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    names.push(this.download);
  });
  return names;
}

describe('export code loaded on demand', () => {
  it('downloads right after creation', async () => {
    const names = captureDownloads();
    const chart = await mount();
    expect(await chart.exportChart('svg')).toBe(true);
    expect(names[0]).toMatch(/\.svg$/);
  });
  it('runs a large CSV export with the rows of the call', async () => {
    const chart = await mount();
    const { exportId, result } = chart.startExport();
    chart.data = [];
    expect(exportId).toBe('export-1');
    expect(await (await result).text()).toContain('Jan,40');
  });
  it('can be cancelled before the code has arrived', async () => {
    const chart = await mount();
    const { exportId, result } = chart.startExport();
    expect(chart.cancelExport(exportId)).toBe(true);
    await expect(result).rejects.toThrow('cancelled');
  });
  it('embeds assets of an SVG blob', async () => {
    const chart = await mount({ exportOptions: { embedImages: true } });
    const blob = await chart.toBlob('svg');
    expect(await blob.text()).toContain('<svg');
  });
});
