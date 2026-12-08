import { afterEach, expect, it, vi } from 'vitest';
import { sharedObserverCount } from './numeric-shared.js';
import { warTestUtils as t } from './numeric-test-utils.js';
import { WarNumericTextBox } from './war-numeric-text-box.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('NUME-A11-F01 measures renders against a budget', async () => {
  const field = await t.mount({ perf: true, renderBudget: -1 });
  const over = vi.fn();
  field.addEventListener('war-perf', over);
  field.value = 3;
  await field.updateComplete;
  expect(field.getPerf().renders).toBeGreaterThan(0);
  expect(field.getPerf().over).toBeGreaterThan(0);
  expect(over).toHaveBeenCalled();
});

it('NUME-A11-F02 samples a huge suggestion range', async () => {
  const field = await t.mount({ suggestions: '0..1000000..1', maxPoints: 50 });
  const count = field.shadowRoot!.querySelectorAll('option').length;
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThanOrEqual(50);
});

it('NUME-A11-F03 applies streamed updates and can pause', async () => {
  const field = await t.mount({ value: 0 });
  const changed = vi.fn();
  field.addEventListener('war-change', changed);
  field.pushUpdate(5);
  await field.updateComplete;
  expect(field.value).toBe(5);
  expect(changed).not.toHaveBeenCalled();
  field.pause();
  field.pushUpdate(6);
  field.pushUpdate(7);
  expect(field.value).toBe(5);
  field.resume();
  expect(field.value).toBe(7);
});

it('NUME-A11-F04 cleans up timers and observers', async () => {
  vi.useFakeTimers();
  const base = sharedObserverCount();
  const field = await t.mount({
    liveUpdate: true,
    debounce: 500,
    asyncValidator: () => Promise.resolve(null),
  });
  t.type(field, '4');
  field.value = 2;
  await field.updateComplete;
  expect(vi.getTimerCount()).toBeGreaterThan(0);
  field.remove();
  expect(vi.getTimerCount()).toBe(0);
  expect(field.isDestroyed).toBe(true);
  expect(sharedObserverCount()).toBe(base);
});

it('NUME-A11-F05 shares observers between many instances', async () => {
  const base = sharedObserverCount();
  for (let n = 0; n < 40; n++) await t.mount({ value: n });
  expect(sharedObserverCount() - base).toBeLessThanOrEqual(4);
  document.body.replaceChildren();
  expect(sharedObserverCount()).toBe(base);
});

it('NUME-A11-F06 loads optional features only when used', async () => {
  const plain = await t.mount({ value: 1 });
  expect(plain.featuresLoaded).toBe(false);
  plain.allowExpressions = true;
  await plain.updateComplete;
  await plain.featuresReady;
  expect(plain.featuresLoaded).toBe(true);
});

it('NUME-A11-F07 survives throwing custom functions and retries', async () => {
  const field = await t.mount({
    parser: () => {
      throw new Error('parser broke');
    },
  });
  const failed = vi.fn();
  field.addEventListener('war-error', failed);
  t.type(field, '5');
  t.input(field).dispatchEvent(new FocusEvent('blur'));
  await Promise.resolve();
  await field.updateComplete;
  expect(field.errorState).toBe('parser broke');
  expect(failed).toHaveBeenCalledOnce();
  expect(field.shadowRoot!.querySelector('.note')?.textContent).toContain(
    'parser broke',
  );
  field.parser = undefined;
  field.retry();
  await field.updateComplete;
  expect(field.errorState).toBe('');
});

it('NUME-A11-F08 shows empty and loading states', async () => {
  const field = await t.mount({ emptyContent: 'No value yet' });
  expect(field.shadowRoot!.querySelector('.empty')?.textContent).toContain(
    'No value yet',
  );
  field.loading = true;
  await field.updateComplete;
  expect(field.shadowRoot!.querySelector('.loading')).not.toBeNull();
  expect(t.input(field).getAttribute('aria-busy')).toBe('true');
  expect(t.input(field).readOnly).toBe(true);
});

it('NUME-A11-F09 collapses extras below a minimum width', async () => {
  let notify: (entries: unknown[]) => void = () => undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: (entries: unknown[]) => void) {
        notify = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const field = await t.mount({ minSize: 200, resizeMode: 'fluid' });
  notify([{ target: field, contentRect: { width: 120 } }]);
  await field.updateComplete;
  expect(field.hasAttribute('compact')).toBe(true);
  notify([{ target: field, contentRect: { width: 300 } }]);
  await field.updateComplete;
  expect(field.hasAttribute('compact')).toBe(false);
  expect(field.getAttribute('resize-mode')).toBe('fluid');
});

it('NUME-A11-F10 records events and exposes state for tests', async () => {
  const field = await t.mount({ testing: true, value: 1 });
  field.setValue(2);
  expect(field.eventLog.map((e) => e.name)).toContain('war-change');
  expect(field.getState()).toMatchObject({
    value: 2,
    text: '2',
    state: 'idle',
  });
  field.clearEventLog();
  expect(field.eventLog).toEqual([]);
  expect(t.input(field).dataset.testid).toBe('numeric-input');
});

it('NUME-A11-F11 gives deterministic output with a fixed clock and locale', async () => {
  const field = await t.mount({
    fixedLocale: true,
    format: 'decimal',
    clock: () => 1000,
    value: 1,
  });
  field.setValue(1234.5);
  await field.updateComplete;
  expect(field.display(1234.5)).toBe('1,234.5');
  expect(field.changes).toEqual([{ from: 1, to: 1234.5, at: 1000 }]);
});

it('NUME-A11-F12 renders every reference state and reports misconfiguration', async () => {
  for (const state of WarNumericTextBox.referenceStates) {
    const field = await t.mount(state.props);
    expect(field.shadowRoot!.querySelector('input'), state.name).not.toBeNull();
    expect(field.diagnostics(), state.name).toEqual([]);
  }
  const bad = await t.mount({
    min: 5,
    max: 1,
    step: 0,
    locale: 'xx-invalid-locale-zz',
  });
  const found = bad.diagnostics();
  expect(found).toContain('min is greater than max.');
  expect(found).toContain('step must be greater than zero.');
  expect(found.some((line) => line.includes('locale'))).toBe(true);
});
