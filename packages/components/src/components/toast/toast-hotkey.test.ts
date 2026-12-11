import { afterEach, describe, expect, it } from 'vitest';
import './war-toaster.js';
import { createToaster, resetWarToast } from './toast-store.js';
import type { WarToaster } from './war-toaster.js';

const press = (key = 'F8') =>
  document.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      code: key,
      bubbles: true,
      cancelable: true,
    }),
  );

describe('region hotkey and landmarks', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    resetWarToast();
  });
  const mount = async (id: string, label: string) => {
    const toaster = document.createElement('war-toaster') as WarToaster;
    toaster.toasterId = id;
    toaster.regionLabel = label;
    document.body.append(toaster);
    createToaster({ id }).show('Undo delete', {
      duration: 0,
      actions: [{ id: 'undo', label: 'Undo' }],
    });
    await toaster.updateComplete;
    return toaster;
  };
  it('labels the region and defaults the hotkey to F8', async () => {
    const toaster = await mount('a', 'Alerts');
    expect(toaster.hotkey).toBe('F8');
    expect(
      toaster
        .shadowRoot!.querySelector('[role="region"]')!
        .getAttribute('aria-label'),
    ).toBe('Alerts');
  });
  it('cycles through regions and can be disabled', async () => {
    const one = await mount('a', 'First');
    const two = await mount('b', 'Second');
    const seen: string[] = [];
    document.addEventListener('war-toaster-region-focus', (event) =>
      seen.push((event as CustomEvent<{ label: string }>).detail.label),
    );
    press();
    expect(two.shadowRoot!.activeElement).not.toBeNull();
    press();
    expect(one.shadowRoot!.activeElement).not.toBeNull();
    expect(seen).toEqual(['Second', 'First']);
  });
  it('does nothing when hotkey is null', async () => {
    const only = await mount('c', 'Only');
    only.hotkey = null;
    let fired = false;
    document.addEventListener(
      'war-toaster-region-focus',
      () => (fired = true),
      { once: true },
    );
    press();
    expect(fired).toBe(false);
  });
});
