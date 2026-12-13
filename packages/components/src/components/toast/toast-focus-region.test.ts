import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-toaster.js';
import { createToaster, resetWarToast } from './toast-store.js';
import type { WarToaster } from './war-toaster.js';

describe('toaster avoids obscuring focus', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    resetWarToast();
    vi.restoreAllMocks();
  });
  it('flips the region and reports the event', async () => {
    const toaster = document.createElement('war-toaster') as WarToaster;
    toaster.toasterId = 'f';
    const button = document.createElement('button');
    document.body.append(toaster, button);
    createToaster({ id: 'f' }).show('Saved', { duration: 0 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await toaster.updateComplete;
    const rect = (left: number, top: number, right: number, bottom: number) =>
      ({
        left,
        top,
        right,
        bottom,
        width: right - left,
        height: bottom - top,
      }) as DOMRect;
    vi.spyOn(toaster, 'getBoundingClientRect').mockReturnValue(
      rect(600, 400, 1000, 700),
    );
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(
      rect(700, 500, 800, 540),
    );
    vi.stubGlobal('requestAnimationFrame', (callback: () => void) => {
      callback();
      return 1;
    });
    Object.defineProperty(document.defaultView!, 'requestAnimationFrame', {
      value: (callback: () => void) => {
        callback();
        return 1;
      },
      configurable: true,
    });
    const seen: string[] = [];
    toaster.addEventListener('war-toaster-obscure-avoided', (event) =>
      seen.push((event as CustomEvent<{ strategy: string }>).detail.strategy),
    );
    button.focus();
    expect(toaster.getAttribute('data-avoid')).toBe('flip');
    expect(seen).toEqual(['reposition']);
  });
});
