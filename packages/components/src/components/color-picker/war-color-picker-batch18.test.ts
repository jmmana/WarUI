import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-pointer.js';
import './war-color-picker-popover.js';
import './war-color-picker-a11y-ui.js';
import {
  hydratePreview,
  renderStaticSwatches,
  renderToStaticPreview,
  upgradeStaticSwatches,
} from './static-preview.js';
import { WarColorPickerCellEditor, WarColorPickerHost } from './host.js';
import { COLOR_PICKER_SIZE_MANIFEST, sizeReport } from './size-manifest.js';

interface FsLike {
  readFileSync(path: string, encoding: 'utf8'): string;
}
const fsSpecifier = 'node:fs';
const fs = (await import(/* @vite-ignore */ fsSpecifier)) as FsLike;
/** A repo-root file located from this module, so the test does not depend on the cwd. */
const fromRoot = (path: string) =>
  `${(import.meta as unknown as { dirname: string }).dirname}/../../../../../${path}`;

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});
const mountHtml = (html: string) => {
  const div = document.createElement('div');
  div.innerHTML = html;
  document.body.append(div);
  return div;
};

describe('WarColorPicker area A12 server, host and table integration', () => {
  it('F09 keeps the size manifest in step with the published budget', () => {
    const budgets = JSON.parse(
      fs.readFileSync(fromRoot('tools/bundle-budget/budgets.json'), 'utf8'),
    ) as Record<string, number>;
    expect(COLOR_PICKER_SIZE_MANIFEST[0]!.budget).toBe(budgets['color-picker']);
    const ok = sizeReport(COLOR_PICKER_SIZE_MANIFEST);
    expect(ok.over).toBe(false);
    expect(sizeReport(COLOR_PICKER_SIZE_MANIFEST, 1000).over).toBe(true);
  });
  it('F12 renders deterministic server output for every fallback mode', () => {
    const a = renderToStaticPreview({ value: 'hsl(210, 70%, 50%)' });
    expect(renderToStaticPreview({ value: 'hsl(210, 70%, 50%)' })).toBe(a);
    expect(a).toContain('data-ssr="swatch"');
    expect(a).toMatch(/#[0-9a-f]{6}/i);
    const full = renderToStaticPreview({
      value: 'hsl(210, 70%, 50%)',
      ssrFallback: 'full-css',
    });
    expect(full).toContain('linear-gradient');
    expect(full).not.toContain('<canvas');
    expect(renderToStaticPreview({ value: '#fff', ssrFallback: 'none' })).toBe(
      '',
    );
    expect(renderToStaticPreview({ value: 'x"><b>' })).not.toContain('<b>');
    expect(
      renderToStaticPreview({ value: 'hsl(1, 50%, 50%)', id: 'seed-1' }),
    ).toContain('id="seed-1"');
  });
  it('F13 hydrates once per instance, replays the first click and reports mismatches', () => {
    const root = mountHtml(
      renderToStaticPreview({ value: 'hsl(210, 70%, 50%)' }),
    );
    const el = root.querySelector<HTMLElement>('.war-cp-static')!;
    const hydrated = vi.fn();
    hydratePreview(el, { strategy: 'interaction', onHydrated: hydrated });
    expect(root.querySelector('war-color-picker')).toBeNull();
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(hydrated).toHaveBeenCalledTimes(1);
    expect(root.querySelector('war-color-picker')).not.toBeNull();
    const second = mountHtml(
      renderToStaticPreview({ value: 'hsl(10, 50%, 50%)' }),
    );
    const mismatch = vi.fn();
    hydratePreview(second.querySelector<HTMLElement>('.war-cp-static')!, {
      strategy: 'eager',
      expectedValue: 'hsl(99, 50%, 50%)',
      onMismatch: mismatch,
    });
    expect(mismatch).toHaveBeenCalledWith({
      server: 'hsl(10, 50%, 50%)',
      client: 'hsl(99, 50%, 50%)',
    });
    let notify: (e: { isIntersecting: boolean }[]) => void = () => undefined;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: typeof notify) {
          notify = cb;
        }
        observe() {}
        disconnect() {}
      },
    );
    const third = mountHtml(
      renderToStaticPreview({ value: 'hsl(30, 50%, 50%)' }),
    );
    const done = vi.fn();
    hydratePreview(third.querySelector<HTMLElement>('.war-cp-static')!, {
      strategy: 'visible',
      onHydrated: done,
    });
    expect(done).not.toHaveBeenCalled();
    notify([{ isIntersecting: true }]);
    expect(done).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
  it('F14 serves many triggers with one panel, flushes on rebind and closes on removal', async () => {
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(
      () => undefined,
    );
    const host = new WarColorPickerHost();
    const wrap = document.createElement('div');
    document.body.append(wrap);
    const triggers = Array.from({ length: 50 }, () => {
      const b = document.createElement('button');
      wrap.append(b);
      return b;
    });
    const got: string[] = [];
    const rebinds: boolean[] = [];
    host.onRebind = (d) => rebinds.push(d.flushed);
    host.open(triggers[0]!, 'hsl(10, 50%, 50%)', {
      onValueChange: (v) => got.push(`a:${v}`),
    });
    host.panel!.dispatchEvent(
      new CustomEvent('valueInput', { detail: { value: 'hsl(20, 50%, 50%)' } }),
    );
    host.open(triggers[1]!, 'hsl(30, 50%, 50%)', {
      onValueChange: (v) => got.push(`b:${v}`),
    });
    expect(got).toEqual(['a:hsl(20, 50%, 50%)']);
    expect(rebinds).toEqual([false, true]);
    expect(WarColorPickerHost.panelInstances).toBe(1);
    expect(host.activeTrigger).toBe(triggers[1]);
    triggers[1]!.remove();
    await Promise.resolve();
    expect(host.activeTrigger).toBeUndefined();
    host.destroy();
    expect(WarColorPickerHost.panelInstances).toBe(0);
  });
  it('F15 renders static swatches with no per-instance listeners and upgrades one on click', () => {
    const t = renderStaticSwatches(['hsl(1, 50%, 50%)', 'hsl(2, 50%, 50%)'], {
      alpha: false,
    });
    expect(t.nodesPerSwatch).toBe(1);
    const box = mountHtml(t.html);
    const swatches = box.querySelectorAll('.war-cp-sw');
    expect(swatches).toHaveLength(2);
    expect(box.querySelectorAll('.war-cp-sw *')).toHaveLength(0);
    expect(
      renderStaticSwatches(['hsl(1, 50%, 50%)'], { alpha: true })
        .nodesPerSwatch,
    ).toBe(2);
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(
      () => undefined,
    );
    const upgraded = vi.fn();
    const stop = upgradeStaticSwatches(box, {
      upgradeOn: 'click',
      onUpgrade: upgraded,
    });
    (swatches[1] as HTMLElement).click();
    expect(upgraded).toHaveBeenCalledWith(
      expect.objectContaining({ index: 1, value: 'hsl(2, 50%, 50%)' }),
    );
    expect(box.querySelectorAll('war-color-picker')).toHaveLength(1);
    expect(box.querySelectorAll('.war-cp-sw')).toHaveLength(1);
    stop();
  });
  it('F16 attributes commits to the row, cancels on Escape and settles a detached cell once', () => {
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(
      () => undefined,
    );
    const host = new WarColorPickerHost();
    const commits: string[] = [];
    const cancels: string[] = [];
    const editor = new WarColorPickerCellEditor({
      host,
      commitOn: 'enter',
      onCommit: (d) => commits.push(`${d.rowId}:${d.value}`),
      onCancel: (d) => cancels.push(`${d.rowId}:${d.value}`),
    });
    const cell = document.createElement('div');
    document.body.append(cell);
    editor.edit(42, cell, 'hsl(10, 50%, 50%)');
    host.panel!.dispatchEvent(
      new CustomEvent('valueInput', { detail: { value: 'hsl(80, 50%, 50%)' } }),
    );
    expect(editor.key(new KeyboardEvent('keydown', { key: 'Enter' }))).toBe(
      true,
    );
    expect(commits).toEqual(['42:hsl(80, 50%, 50%)']);
    editor.edit(7, cell, 'hsl(10, 50%, 50%)');
    host.panel!.dispatchEvent(
      new CustomEvent('valueInput', { detail: { value: 'hsl(99, 50%, 50%)' } }),
    );
    expect(editor.key(new KeyboardEvent('keydown', { key: 'Escape' }))).toBe(
      true,
    );
    expect(cancels).toEqual(['7:hsl(10, 50%, 50%)']);
    editor.edit(9, cell, 'hsl(10, 50%, 50%)');
    cell.remove();
    expect(editor.checkAttached()).toBe(true);
    expect(editor.checkAttached()).toBe(false);
    expect(commits).toHaveLength(2);
    host.destroy();
  });
});
