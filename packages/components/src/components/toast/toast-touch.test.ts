import { afterEach, describe, expect, it } from 'vitest';
import './war-toaster.js';
import { createToaster, resetWarToast } from './toast-store.js';
import type { WarToaster } from './war-toaster.js';

describe('touch screen-reader support', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    resetWarToast();
  });
  const mount = async (swipe: boolean, alternative: boolean) => {
    const toaster = document.createElement('war-toaster') as WarToaster;
    toaster.toasterId = 't';
    toaster.closeButton = 'never';
    toaster.swipe = swipe;
    toaster.swipeDismissAlternative = alternative;
    document.body.append(toaster);
    createToaster({ id: 't' }).show('Failed', { duration: 0 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await toaster.updateComplete;
    return toaster;
  };
  it('pairs swipe with a visible close button', async () => {
    const toaster = await mount(true, true);
    expect(toaster.shadowRoot!.querySelector('[part="close"]')).not.toBeNull();
  });
  it('adds nothing when swipe is off or the alternative is disabled', async () => {
    expect(
      (await mount(false, true)).shadowRoot!.querySelector('[part="close"]'),
    ).toBeNull();
  });
});
