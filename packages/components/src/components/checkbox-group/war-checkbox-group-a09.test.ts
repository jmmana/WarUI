import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarUITestMode } from '../../base/dev-warn.js';
import { WarCheckboxGroup } from './war-checkbox-group.js';

afterEach(() => {
  document.body.replaceChildren();
  WarUITestMode.instantTransitions = false;
  vi.useRealTimers();
});

async function mount(props: Partial<WarCheckboxGroup> = {}) {
  const group = new WarCheckboxGroup();
  group.label = 'Topics';
  group.options = ['News', 'Offers'];
  Object.assign(group, props);
  document.body.append(group);
  await group.updateComplete;
  return group;
}

async function settle(group: WarCheckboxGroup) {
  await Promise.resolve();
  await group.updateComplete;
  await group.updateComplete;
}

const find = (group: WarCheckboxGroup, selector: string) =>
  group.shadowRoot!.querySelector<HTMLElement>(selector);
const options = (group: WarCheckboxGroup) =>
  group.shadowRoot!.querySelectorAll<HTMLElement>('[part="option"]');
const numbers = (length: number) => Array.from({ length }, (_, i) => i);

describe('WarCheckboxGroup CHECK-A09 performance and reliability', () => {
  it('CHECK-A09-F01 batches updates into one render', async () => {
    const group = await mount();
    const before = group.renderStats.renders;
    group.caption = 'a';
    group.legend = 'b';
    await group.updateComplete;
    expect(group.renderStats.renders).toBe(before + 1);
  });

  it('CHECK-A09-F02 windows large data and reports the range', async () => {
    const group = await mount({ options: numbers(5000), pageSize: 20 });
    expect(options(group)).toHaveLength(20);
    expect(find(group, '[part="pager"]')!.textContent).toContain('5000');
    find(group, '[part="next-page"]')!.click();
    await group.updateComplete;
    expect(
      options(group)[0]!.querySelector('input')!.getAttribute('aria-posinset'),
    ).toBe('21');
  });

  it('CHECK-A09-F03 reuses elements and can pause updates', async () => {
    const group = await mount();
    const first = options(group)[0];
    group.options = ['Zero', 'News', 'Offers'];
    await group.updateComplete;
    expect(options(group)[1]).toBe(first);
    group.paused = true;
    await group.updateComplete;
    group.options = ['Only'];
    await group.updateComplete;
    expect(options(group)).toHaveLength(3);
    group.paused = false;
    await group.updateComplete;
    expect(options(group)).toHaveLength(1);
  });

  it('CHECK-A09-F04 survives repeated re-attachment', async () => {
    const group = await mount({ linkedTo: 'other' });
    const added = vi.spyOn(document, 'addEventListener');
    const removed = vi.spyOn(document, 'removeEventListener');
    for (let cycle = 0; cycle < 100; cycle += 1) {
      group.remove();
      document.body.append(group);
    }
    expect(removed.mock.calls.length).toBeGreaterThanOrEqual(
      added.mock.calls.length,
    );
    vi.restoreAllMocks();
  });

  it('CHECK-A09-F05 defers off-screen instances', async () => {
    let reveal = (): void => {};
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: unknown[]) => void) {
          reveal = () => callback([{ isIntersecting: true }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    const group = new WarCheckboxGroup();
    group.lazy = true;
    group.options = ['A'];
    document.body.append(group);
    await group.updateComplete;
    expect(find(group, '[part="placeholder"]')).not.toBeNull();
    reveal();
    await group.updateComplete;
    expect(options(group)).toHaveLength(1);
    vi.unstubAllGlobals();
  });

  it('CHECK-A09-F06 falls back when a feature fails to load', async () => {
    const group = await mount();
    await group.loadFeature('Export', () => Promise.reject(new Error('x')));
    await group.updateComplete;
    expect(find(group, '[part="feature"]')!.textContent).toContain('Export');
    expect(options(group)).toHaveLength(2);
  });

  it('CHECK-A09-F07 contains renderer errors and retries', async () => {
    let broken = true;
    const errors = vi.fn();
    document.addEventListener('war-checkbox-group-error', errors);
    const group = await mount({
      renderOption: () => {
        if (broken) throw new Error('boom');
        return 'fine';
      },
    });
    await settle(group);
    expect(options(group)).toHaveLength(2);
    expect(find(group, '[part="render-error"]')).not.toBeNull();
    expect(errors).toHaveBeenCalledTimes(1);
    broken = false;
    group.retry();
    await settle(group);
    expect(find(group, '[part="render-error"]')).toBeNull();
    document.removeEventListener('war-checkbox-group-error', errors);
  });

  it('CHECK-A09-F08 explains empty and invalid data', async () => {
    const group = await mount({ options: [] });
    expect(find(group, 'slot:not([name])')!.textContent).toContain(
      'No options yet',
    );
    group.options = [null, { label: 'no value' }, 'ok', 'ok'];
    await group.updateComplete;
    expect(find(group, '[part="invalid"]')).not.toBeNull();
  });

  it('CHECK-A09-F09 classifies the container width', async () => {
    const group = await mount();
    group.applyWidth(200);
    expect(group.dataset.width).toBe('narrow');
    group.applyWidth(0);
    expect(group.dataset.width).toBe('narrow');
    group.applyWidth(900);
    expect(group.dataset.width).toBe('wide');
  });

  it('CHECK-A09-F10 offers test hooks, snapshot and event log', async () => {
    const group = await mount({ testHooks: true });
    expect(find(group, '[data-testid="war-cbg-option-News"]')).not.toBeNull();
    group.selectAll();
    expect(group.snapshot().selection).toBe('all');
    expect(group.eventLog).toContain('war-checkbox-group-change');
  });

  it('CHECK-A09-F11 announces without delay in test mode', async () => {
    vi.useFakeTimers();
    WarUITestMode.instantTransitions = true;
    const group = await mount({ announce: true });
    group.selectAll();
    await vi.advanceTimersByTimeAsync(0);
    await group.updateComplete;
    expect(find(group, '[part="announcement"]')!.textContent).toContain(
      '2 added',
    );
  });

  it('CHECK-A09-F12 shows local diagnostics only on request', async () => {
    const group = await mount();
    expect(find(group, '[part="diagnostics"]')).toBeNull();
    group.diagnostics = true;
    await group.updateComplete;
    expect(find(group, '[part="diagnostics"]')!.textContent).toContain(
      'renders:',
    );
  });
});
