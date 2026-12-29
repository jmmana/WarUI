/** DATE-A15-F25: the built-in texts of the right-to-left languages. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { messageKeys } from './strings.js';
import { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('F25 labels for ar, he, fa and ur', () => {
  it.each(['ar', 'he', 'fa', 'ur'])('%s translates every key and reaches the picker', async (language) => {
    const { messages } = (await import(`./strings-${language}.ts`)) as { messages: Record<string, unknown> };
    expect(messageKeys().filter((key) => !(key in messages) && !key.startsWith('dtp'))).toEqual([]);
    const el = new WarDateTimePicker();
    Object.assign(el, { mode: 'date', uiLocale: language, clearable: true, defaultValue: '2024-05-15' });
    document.body.append(el);
    const clear = () => el.renderRoot.querySelector('[part=clear]')?.getAttribute('aria-label');
    await vi.waitFor(() => expect(clear()).toContain(messages['clear'] as string));
  });
});
