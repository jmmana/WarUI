import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  linksOf,
  makeAnchor,
  pause,
} from './__fixtures__/anchor-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('war-anchor state and reporting', () => {
  it('describes the list and what changed', async () => {
    const el = await makeAnchor();
    expect(el.describe()).toContain('One');
    expect(el.describe()).toContain('- Three');
    expect(el.describeChanges()).toContain('Now:');
    expect(el.describeChanges()).toBe('No change');
    el.updateItem('one', { label: 'Uno' });
    await el.updateComplete;
    expect(el.describeChanges()).toContain('Was:');
  });

  it('reports state, stats and diagnostics', async () => {
    const el = await makeAnchor();
    linksOf(el)[1]!.click();
    await el.updateComplete;
    expect(el.getState()).toMatchObject({ count: 3 });
    expect(el.getStats()['two']).toBe(1);
    const info = el.diagnostics();
    expect(info.rendered).toBe(3);
    expect(info.missing).toEqual([]);
    el.updateItem('three', { label: 'Tres' });
    expect(linksOf(el).length).toBeGreaterThan(0);
  });

  it('lists missing targets in diagnostics', async () => {
    const el = await makeAnchor({
      items: [{ id: 'ghost', label: 'Ghost' }],
    });
    expect(el.diagnostics().missing).toEqual(['ghost']);
  });

  it('exports tokens', async () => {
    const el = await makeAnchor();
    expect(Object.keys(el.exportTokens())).toContain('--war-anchor-accent');
  });

  it('copies a link and reports a clipboard failure', async () => {
    const el = await makeAnchor();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    expect(await el.copy('two')).toBe(true);
    expect(writeText).toHaveBeenCalledOnce();
    const errors = vi.fn();
    el.addEventListener('war-error', errors);
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: () => Promise.reject(new Error('no')) },
    });
    expect(await el.copy('two')).toBe(false);
    expect(errors).toHaveBeenCalledOnce();
  });

  it('keeps read sections between visits and can reset them', async () => {
    localStorage.setItem('war-anchor:k', JSON.stringify(['one']));
    const el = await makeAnchor({ persistKey: 'k', trackRead: true });
    expect(el.getState().read).toContain('one');
    el.resetRead();
    expect(localStorage.getItem('war-anchor:k')).toBeNull();
    expect(el.getState().read).toEqual([]);
  });

  it('loads items lazily and retries after an error', async () => {
    let attempts = 0;
    const el = await makeAnchor({
      items: undefined,
      loadItems: () => {
        attempts++;
        if (attempts === 1) return Promise.reject(new Error('down'));
        return Promise.resolve([{ id: 'one', label: 'Loaded' }]);
      },
    });
    await pause();
    const errors = vi.fn();
    el.addEventListener('war-error', errors);
    await el.retry();
    await pause();
    expect(linksOf(el).map((link) => link.textContent?.trim())).toContain(
      'Loaded',
    );
  });

  it('focuses the current or first link', async () => {
    const el = await makeAnchor();
    el.focus();
    expect(linksOf(el)).toContain(el.shadowRoot!.activeElement);
  });
});
