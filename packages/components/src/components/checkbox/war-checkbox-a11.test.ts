import { afterEach, describe, expect, it, vi } from 'vitest';
import { monotonicNow, WarCheckbox } from './war-checkbox.js';

async function mount(options: Partial<WarCheckbox> = {}) {
  const checkbox = new WarCheckbox();
  Object.assign(checkbox, options);
  document.body.append(checkbox);
  await checkbox.updateComplete;
  return checkbox;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('WarCheckbox A11 performance and reliability', () => {
  it('CHEC-A11-F01 keeps accessible state on a batch of freshly created instances', async () => {
    const controls = Array.from({ length: 32 }, (_, index) => {
      const checkbox = new WarCheckbox();
      checkbox.label = `Preference ${index}`;
      return checkbox;
    });
    document.body.append(...controls);
    await Promise.all(controls.map((checkbox) => checkbox.updateComplete));
    expect(controls.every((checkbox) => checkbox.shadowRoot?.querySelector('[role="checkbox"]')?.getAttribute('aria-checked') === 'false')).toBe(true);
  });

  it('CHEC-A11-F02 updates group members and emits opt-in metrics', async () => {
    const first = await mount({ name: 'batch', performanceMetrics: true });
    const members = [first, ...await Promise.all(Array.from({ length: 8 }, () => mount({ name: 'batch', performanceMetrics: true })))];
    const metrics = vi.fn();
    first.addEventListener('war-checkbox-metrics', metrics);
    vi.spyOn(performance, 'now').mockReturnValue(100);
    first.selectGroup(true);
    await Promise.all(members.map((member) => member.updateComplete));
    expect(members.every((member) => member.checked)).toBe(true);
    expect(metrics).toHaveBeenCalledOnce();
    expect((metrics.mock.calls[0]?.[0] as CustomEvent).detail).toMatchObject({ operation: 'selectGroup', count: 9, checked: true, durationMs: 0 });
  });

  it('CHEC-A11-F03 remains usable after removal and reattachment', async () => {
    const checkbox = await mount({ label: 'Reconnect safely' });
    checkbox.remove();
    document.body.append(checkbox);
    await checkbox.updateComplete;
    checkbox.toggle();
    await checkbox.updateComplete;
    expect(checkbox.checked).toBe(true);
    expect(checkbox.shadowRoot?.querySelector('[role="checkbox"]')?.getAttribute('aria-checked')).toBe('true');
  });

  it('CHEC-A11-F05 uses host test selectors and deterministic internal ids', async () => {
    const checkbox = await mount({ id: 'stable-preference', label: 'Stable preference', testMode: true });
    checkbox.setAttribute('data-testid', 'stable-preference');
    expect(document.querySelector('[data-testid="stable-preference"]')).toBe(checkbox);
    expect(checkbox.shadowRoot?.querySelector('button')?.getAttribute('aria-labelledby')).toBe('war-checkbox-stable-preference-label');
    expect(checkbox.shadowRoot?.querySelector('button')?.getAttribute('style')).toContain('--war-checkbox-motion: 0ms');
  });

  it('CHEC-A11-F08 keeps metrics disabled unless explicitly enabled', async () => {
    const checkbox = await mount({ name: 'unmetered' });
    const metrics = vi.fn();
    checkbox.addEventListener('war-checkbox-metrics', metrics);
    checkbox.selectGroup(true);
    expect(metrics).not.toHaveBeenCalled();
  });

  it('CHEC-A11-F11 keeps optional metrics safe without the Performance API', async () => {
    expect(monotonicNow(undefined)).toBeGreaterThan(0);
    const checkbox = await mount({ label: 'Basic mode remains available' });
    checkbox.toggle();
    await checkbox.updateComplete;
    expect(checkbox.checked).toBe(true);
  });

  it('CHEC-A11-F12 survives rapid repeated state requests with the final state intact', async () => {
    const checkbox = await mount({ label: 'Stress control' });
    for (let index = 0; index < 100; index += 1) checkbox.toggle();
    await checkbox.updateComplete;
    expect(checkbox.checked).toBe(false);
    checkbox.toggle();
    await checkbox.updateComplete;
    expect(checkbox.checked).toBe(true);
  });
});
