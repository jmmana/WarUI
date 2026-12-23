// MARK-A10-F05: layout modes, the tabbed layout and why the layout changed.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { mdKey, mdMake, mdPart, mdRecord, mdTab } from './md-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

/** Makes a split editor whose width the test decides. */
async function make(props: Record<string, unknown> = {}) {
  let report: (width: number) => void = () => undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(run: (entries: unknown[]) => void) {
        report = (width) => run([{ contentRect: { width } }]);
      }
      observe(): void {}
      disconnect(): void {}
    },
  );
  const el = await mdMake({ mode: undefined, defaultValue: 'a', ...props });
  el.setMode('split');
  await el.updateComplete;
  const resize = async (width: number) => {
    report(width);
    await el.updateComplete;
  };
  return { el, resize };
}

const tab = (el: Element, name: string) => mdPart(el, `[data-tab="${name}"]`)!;
const pane = (el: Element, name: string) =>
  mdPart(el, `.pane[data-pane="${name}"]`);

describe('layout modes', () => {
  it('turns to tabs when narrow, back when wide, and says why', async () => {
    const { el, resize } = await make({ narrowFallback: 'tabs' });
    const layouts = mdRecord(el, 'war-layoutchange');
    await resize(400);
    await resize(900);
    el.splitOrientation = 'vertical';
    await el.updateComplete;
    expect(layouts.map((e) => e.detail)).toEqual([
      { layout: 'tabs', previous: 'side', reason: 'responsive' },
      { layout: 'side', previous: 'tabs', reason: 'responsive' },
      { layout: 'stacked', previous: 'side', reason: 'api' },
    ]);
  });

  it('says whether the user or the program changed the mode', async () => {
    const { el } = await make();
    const changes = mdRecord(el, 'war-modechange');
    mdTab(el, 'preview')!.click();
    await el.updateComplete;
    el.setMode('source');
    expect(changes.map((e) => e.detail['reason'])).toEqual(['user', 'api']);
  });

  it('follows the tab pattern and its arrow keys', async () => {
    const { el, resize } = await make({ narrowFallback: 'tabs' });
    await resize(400);
    await el.updateComplete;
    expect(tab(el, 'source').getAttribute('tabindex')).toBe('0');
    expect(tab(el, 'preview').getAttribute('tabindex')).toBe('-1');
    expect(pane(el, 'preview')).toBeNull();
    expect(pane(el, 'source')!.getAttribute('role')).toBe('tabpanel');
    for (const [key, name] of [
      ['ArrowRight', 'preview'],
      ['ArrowRight', 'source'],
      ['End', 'preview'],
      ['Home', 'source'],
      ['ArrowLeft', 'preview'],
    ]) {
      await mdKey(el, el.shadowRoot!.activeElement ?? tab(el, 'source'), {
        key,
      });
      await el.updateComplete;
      expect(tab(el, name!).getAttribute('aria-selected')).toBe('true');
      expect(el.shadowRoot!.activeElement).toBe(tab(el, name!));
    }
    const shown = pane(el, 'preview')!;
    expect(shown.getAttribute('aria-labelledby')).toBe(tab(el, 'preview').id);
    expect(tab(el, 'preview').getAttribute('aria-controls')).toBe(shown.id);
    await resize(900);
    await el.updateComplete;
    expect(pane(el, 'source')!.getAttribute('role')).toBeNull();
    expect(pane(el, 'preview')!.getAttribute('role')).toBeNull();
  });

  it('shows the panes of each mode and keeps the ratio in range', async () => {
    const { el } = await make({ defaultSplitRatio: 5 });
    const shown = () =>
      ['source', 'preview'].filter((name) => pane(el, name) !== null);
    expect(shown()).toEqual(['source', 'preview']);
    const divider = mdPart(el, '.divider')!;
    expect(el.currentSplitRatio).toBe(0.9);
    expect(divider.getAttribute('aria-valuenow')).toBe('90');
    expect(divider.getAttribute('aria-valuemax')).toBe('90');
    el.setMode('source');
    await el.updateComplete;
    expect(shown()).toEqual(['source']);
    el.setMode('preview');
    await el.updateComplete;
    expect(shown()).toEqual(['preview']);
  });
});
