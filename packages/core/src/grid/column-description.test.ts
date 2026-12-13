import { describe, expect, it } from 'vitest';
import { resolveGridColumnInfo } from './column-description.js';

describe('column description', () => {
  it('prefers static, then provider, then fallback', async () => {
    expect(
      await resolveGridColumnInfo({ id: 'a', descriptionMarkdown: '**x**' }),
    ).toBe('**x**');
    expect(
      await resolveGridColumnInfo({ id: 'a' }, () =>
        Promise.resolve('from provider'),
      ),
    ).toBe('from provider');
    expect(await resolveGridColumnInfo({ id: 'a' })).toBe(
      'No description for a.',
    );
  });
  it('survives provider errors', async () => {
    expect(
      await resolveGridColumnInfo({ id: 'a' }, () =>
        Promise.reject(new Error('x')),
      ),
    ).toContain('unavailable');
  });
});
