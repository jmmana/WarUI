import { describe, expect, it } from 'vitest';
import { createStyleElement, trustedHtml } from './bar-chart-csp.js';

describe('csp', () => {
  it('carries the nonce and skips injection when disabled', () => {
    const doc = {
      createElement: () => ({ nonce: '', textContent: '' }),
    } as unknown as Document;
    expect(createStyleElement(doc, 'a{}', 'n1')?.nonce).toBe('n1');
    expect(createStyleElement(doc, 'a{}', 'n1', false)).toBeUndefined();
  });
  it('defaults the policy name and falls back on failure', () => {
    let name = '';
    const ok = trustedHtml('<b>x</b>', {
      factory: {
        createPolicy: (n) => {
          name = n;
          return { createHTML: (s) => `T:${s}` };
        },
      },
    });
    expect(name).toBe('warui-chart');
    expect(ok.html).toBe('T:<b>x</b>');
    const bad = trustedHtml('x', {
      factory: {
        createPolicy: () => {
          throw new Error('dup');
        },
      },
    });
    expect(bad.fallback).toBe(true);
  });
});
