import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-scroll-area.js';

afterEach(() => document.body.replaceChildren());

describe('scroll-area theme loaded on demand', () => {
  it('applies a theme set right after creation and clears it on auto', async () => {
    const area = document.createElement('war-scroll-area');
    area.theme = 'dark';
    document.body.append(area);
    await area.updateComplete;
    await vi.waitFor(() =>
      expect(area.style.getPropertyValue('--war-color-surface')).not.toBe(''),
    );
    area.theme = 'auto';
    await area.updateComplete;
    expect(area.style.getPropertyValue('--war-color-surface')).toBe('');
  });
});
