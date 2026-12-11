import { afterEach, expect, test, vi } from 'vitest';
import { warButtonPrepareHydration } from './button-hydration.js';

function warButtonNative() {
  const button = document.createElement('button');
  button.textContent = 'Save';
  document.body.append(button);
  return button;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('F17 defaults to native and retains focus and node identity', () => {
  const button = warButtonNative();
  const click = vi.fn();
  button.addEventListener('click', click);
  button.focus();
  const controller = warButtonPrepareHydration(button);
  button.click();
  controller.hydrate();
  expect(click).toHaveBeenCalledOnce();
  expect(document.activeElement).toBe(button);
  expect(button.dataset.warHydrated).toBe('true');
});
test('F17 replays each activation once, suppressing native action and duplicate bootstrap', () => {
  const button = warButtonNative();
  const replay = vi.fn();
  const click = vi.fn();
  const controller = warButtonPrepareHydration(button, {
    policy: 'replay',
    onReplay: replay,
  });
  button.addEventListener('click', click);
  expect(warButtonPrepareHydration(button)).toBe(controller);
  button.click();
  button.click();
  expect(click).not.toHaveBeenCalled();
  controller.hydrate();
  controller.hydrate();
  expect(replay).toHaveBeenCalledTimes(2);
  button.click();
  expect(click).toHaveBeenCalledOnce();
});
test('F17 expires old captures and fails open when hydration fails', () => {
  vi.useFakeTimers();
  const button = warButtonNative();
  const replay = vi.fn();
  const controller = warButtonPrepareHydration(button, {
    policy: 'replay',
    replayWindowMs: 50,
    timeoutMs: 100,
    onReplay: replay,
  });
  button.click();
  vi.advanceTimersByTime(51);
  controller.hydrate();
  expect(replay).not.toHaveBeenCalled();
  const block = warButtonPrepareHydration(button, {
    policy: 'block',
    timeoutMs: 100,
  });
  const click = vi.fn();
  button.addEventListener('click', click);
  button.focus();
  button.click();
  expect(button.getAttribute('aria-disabled')).toBe('true');
  expect(button.disabled).toBe(false);
  expect(click).not.toHaveBeenCalled();
  vi.advanceTimersByTime(100);
  button.click();
  block.hydrate();
  expect(button.hasAttribute('aria-disabled')).toBe(false);
  expect(click).toHaveBeenCalledOnce();
  expect(document.activeElement).toBe(button);
});
test('F17 skips disabled, loading and detached buttons and disposes pending work', () => {
  for (const attribute of ['disabled', 'loading', 'detached', 'disposed']) {
    const button = warButtonNative();
    const replay = vi.fn();
    const controller = warButtonPrepareHydration(button, {
      policy: 'replay',
      onReplay: replay,
    });
    button.click();
    if (attribute === 'detached') button.remove();
    else if (attribute === 'disposed') controller.dispose();
    else button.setAttribute(attribute, '');
    controller.hydrate();
    expect(replay).not.toHaveBeenCalled();
  }
});
test('F17 restores preexisting disabled semantics and rejects invalid configuration', () => {
  const button = warButtonNative();
  button.setAttribute('aria-disabled', 'true');
  warButtonPrepareHydration(button, { policy: 'block' }).dispose();
  expect(button.getAttribute('aria-disabled')).toBe('true');
  expect(() =>
    warButtonPrepareHydration(button, { timeoutMs: Infinity }),
  ).toThrow(RangeError);
  expect(() => warButtonPrepareHydration(button, { policy: 'replay' })).toThrow(
    TypeError,
  );
});
