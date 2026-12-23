import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-form.js';
import '../text-box/war-text-box.js';

const wait = () => new Promise((resolve) => setTimeout(resolve, 20));

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('war-form with war-text-box', () => {
  it('writes to a bound box without a controlled-mode warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const form = document.createElement('war-form');
    form.innerHTML =
      '<form><war-text-box name="a" label="A"></war-text-box></form>';
    document.body.append(form);
    await form.getState();
    await wait();
    const box = form.querySelector('war-text-box')!;
    await form.setValue('a', 'Ada');
    await wait();
    expect(box.value).toBe('Ada');
    await form.reset();
    await wait();
    expect(box.value).toBe('');
    expect(
      warn.mock.calls.filter((c) => String(c).includes('controlled')),
    ).toEqual([]);
  });
});
