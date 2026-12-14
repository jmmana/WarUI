import { describe, expect, it } from 'vitest';
import { resolveToastLayout } from './toast-responsive.js';

describe('resolveToastLayout', () => {
  const rules = {
    base: { position: 'bottom-center' as const, maxVisible: 2 },
    md: { position: 'top-end' as const },
    xl: { maxVisible: 5 },
  };
  it('merges rules from smallest to largest', () => {
    expect(resolveToastLayout(400, rules)).toMatchObject({
      position: 'bottom-center',
      maxVisible: 2,
    });
    expect(resolveToastLayout(800, rules)).toMatchObject({
      position: 'top-end',
      maxVisible: 2,
    });
    expect(resolveToastLayout(1400, rules)).toMatchObject({
      position: 'top-end',
      maxVisible: 5,
    });
  });
  it('flags full width below the threshold', () => {
    expect(resolveToastLayout(500, undefined, undefined, 600).fullWidth).toBe(
      true,
    );
    expect(resolveToastLayout(700, undefined, undefined, 600).fullWidth).toBe(
      false,
    );
  });
});
