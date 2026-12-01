import { expect, it, vi } from 'vitest';
import { createGridCspStyles, gridColumnWidthRule } from './csp-styles.js';

it('injects and removes nonce-authorized CSS, preserving caller styles', () => {
  const before = document.head.querySelectorAll('style').length;
  const violation = vi.fn();
  const styles = createGridCspStyles(document, {
    styleInjection: 'nonce',
    cspNonce: 'test-nonce',
    onCspViolation: violation,
  });
  styles.replace(gridColumnWidthRule(2, 170));
  const style = document.head.querySelector<HTMLStyleElement>(
    'style[nonce="test-nonce"]',
  );
  expect(style?.textContent).toContain(':nth-child(2) { inline-size: 170px; }');
  document.dispatchEvent(new Event('securitypolicyviolation'));
  expect(violation).toHaveBeenCalledTimes(1);
  styles.dispose();
  document.dispatchEvent(new Event('securitypolicyviolation'));
  expect(violation).toHaveBeenCalledTimes(1);
  expect(document.head.querySelectorAll('style')).toHaveLength(before);
});

it('requires a nonce for style elements and leaves external mode untouched', () => {
  expect(() =>
    createGridCspStyles(document, { styleInjection: 'nonce' }),
  ).toThrow('requires cspNonce');
  const styles = createGridCspStyles(document, { styleInjection: 'external' });
  const count = document.head.childElementCount;
  styles.replace(gridColumnWidthRule(1, 12));
  expect(document.head.childElementCount).toBe(count);
  expect(() => gridColumnWidthRule(0, 20)).toThrow(RangeError);
  styles.dispose();
});
