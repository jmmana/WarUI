/** The Enter hint and the focus after a save (FORM-A12-F09, F19). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  click,
  create,
  get,
  wait,
} from './__fixtures__/form-submit-test-kit.js';
import '../text-box/war-text-box.js';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarForm } from './war-form.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('hint and focus after a save', () => {
  const TWO = `<form id="page"><label>A <input name="a" value="1" /></label><label>B <input name="b" value="2" /></label><textarea name="t"></textarea><button type="submit">Send</button></form>`;
  const described = (el: Element) => el.getAttribute('aria-describedby') ?? '';
  it('the hint leaves the fields it no longer speaks of', async () => {
    const form: WarForm = await create({ enterKeySubmit: 'modifier' }, TWO);
    await wait();
    expect(described(get('textarea'))).toMatch(/hint/);
    form.enterKeySubmit = 'lastField';
    await wait();
    expect(described(get('textarea'))).not.toMatch(/hint/);
    expect(described(get('[name=b]'))).toMatch(/hint/);
    form.enterKeySubmit = 'native';
    await wait();
    expect(described(get('[name=b]'))).not.toMatch(/hint/);
    expect(described(get('button'))).not.toMatch(/hint/);
  });
  it('a new last field takes the hint from the old one', async () => {
    await create({ enterKeySubmit: 'lastField' }, TWO);
    await wait();
    const more = document.createElement('input');
    more.name = 'c';
    get('button').before(more);
    await wait(60);
    more.dispatchEvent(new Event('input', { bubbles: true }));
    await wait(60);
    expect([
      described(get('[name=b]')).includes('hint'),
      described(more).includes('hint'),
    ]).toEqual([false, true]);
  });
  it('focus first skips a disabled field and leaves its tab order alone', async () => {
    await create(
      { focusAfterSuccess: 'first', onSubmit: vi.fn() },
      TWO.replace('name="a"', 'name="a" disabled'),
    );
    click();
    await wait(60);
    expect(get('[name=a]').hasAttribute('tabindex')).toBe(false);
    expect(document.activeElement).toBe(get('[name=b]'));
  });
  it('focus first finds a field of this library', async () => {
    await create(
      { focusAfterSuccess: 'first', onSubmit: vi.fn() },
      `<form id="page"><war-text-box name="a" value="1" label="A"></war-text-box><input name="b" /><button type="submit">Send</button></form>`,
    );
    click();
    await wait(80);
    expect(document.activeElement?.localName).toBe('war-text-box');
  });
  it('a selector that cannot be read is warned about once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    await create({ focusAfterSuccess: '[[bad', onSubmit: vi.fn() }, TWO);
    click();
    await wait(60);
    setDevMode(false);
    // A throw in the timer would fail the run as an unhandled error.
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
