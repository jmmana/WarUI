import '@angular/compiler';
import { Validators } from '@angular/forms';
import { describe, expect, it, vi } from 'vitest';
import { WarNgValidationAdapter } from '../validators/public-api.js';

const context = (row: object = {}) => ({
  row,
  signal: new AbortController().signal,
});

describe('WarNgValidationAdapter', () => {
  it('maps built-in validators to messages', () => {
    const { email } = WarNgValidationAdapter({
      // eslint-disable-next-line @typescript-eslint/unbound-method -- Angular's validators are static functions
      email: { ngValidators: [Validators.required, Validators.email] },
    });
    expect(email![0]!('', context())).toBe('This value is required');
    expect(email![1]!('x', context())).toBe('Enter a valid email address');
    expect(email![1]!('a@b.co', context())).toBeUndefined();
  });

  it('exposes the row and unsubscribes a superseded observable', async () => {
    const unsubscribe = vi.fn();
    const { sku } = WarNgValidationAdapter(
      {
        sku: {
          ngValidators: [
            (control) =>
              control.parent?.get('kind')?.value === 'x' ? { kind: 1 } : null,
          ],
          ngAsyncValidators: [
            () => ({ subscribe: () => ({ unsubscribe }) }) as never,
          ],
        },
      },
      { kind: 'Wrong kind' },
    );
    expect(sku![0]!('a', context({ kind: 'x' }))).toBe('Wrong kind');
    const controller = new AbortController();
    const result = sku![1]!('a', { row: {}, signal: controller.signal });
    controller.abort();
    await expect(result).resolves.toBeUndefined();
    expect(unsubscribe).toHaveBeenCalled();
  });
});
