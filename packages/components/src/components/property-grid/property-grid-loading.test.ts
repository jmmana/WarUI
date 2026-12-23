import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('war-property-grid on demand', () => {
  it('takes a value set before definition and loads what it needs', async () => {
    const early = document.createElement('war-property-grid');
    early.value = { when: '2026-01-02', list: [1] };
    early.inferenceRules = { semanticStrings: true };
    document.body.append(early);
    await early.updateComplete;
    await vi.waitFor(() => {
      expect(
        early.shadowRoot!.querySelector<HTMLInputElement>('[type="date"]')
          ?.value,
      ).toBe('2026-01-02');
    });
    expect(early.shadowRoot!.querySelectorAll('[data-row]')).toHaveLength(2);
  });
});
