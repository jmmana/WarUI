import { describe, expect, it } from 'vitest';
import { validateRendererContract } from './renderer-contract.js';

describe('renderer contract', () => {
  it('accepts a compliant renderer', () => {
    expect(
      validateRendererContract({
        tag: 'span',
        children: [{ tag: 'button', attrs: { 'aria-label': 'Edit' } }],
      }),
    ).toEqual([]);
  });
  it('flags grid roles, missing names and positive tabindex', () => {
    const codes = validateRendererContract({
      tag: 'div',
      role: 'row',
      children: [
        { tag: 'button' },
        { tag: 'a', text: 'Open', attrs: { tabindex: '3' } },
      ],
    }).map((f) => f.code);
    expect(codes).toEqual([
      'grid-role-inside-cell',
      'missing-name',
      'positive-tabindex',
    ]);
  });
  it('flags nested interactive and hidden focusable elements', () => {
    const findings = validateRendererContract({
      tag: 'div',
      children: [
        { tag: 'a', text: 'x', children: [{ tag: 'button', text: 'y' }] },
        {
          tag: 'div',
          attrs: { 'aria-hidden': 'true' },
          children: [
            { tag: 'button', text: 'z' },
            { tag: 'button', text: 'w', attrs: { tabindex: '-1' } },
          ],
        },
      ],
    });
    expect(findings.map((f) => f.code)).toEqual([
      'nested-interactive',
      'hidden-focusable',
    ]);
    expect(findings[0]!.path).toBe('div > a > button');
  });
});
