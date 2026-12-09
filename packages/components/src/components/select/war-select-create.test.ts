import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  $,
  announced,
  create,
  events,
  labels,
  press,
  settle,
  type,
} from './select-test-kit.js';
import type { WarSelect } from './war-select.js';

afterEach(() => document.body.replaceChildren());

async function open(props: Record<string, unknown> = {}) {
  const el = await create({ options: ['Alpha', 'Beta'], ...props });
  el.show();
  await settle(el);
  return el;
}
const creatable = (props: Record<string, unknown> = {}) =>
  open({ creatable: true, ...props });
const enter = async (el: WarSelect, text: string) => {
  await type(el, text);
  await press(el, 'Enter');
};
const notice = (el: WarSelect) => $(el, 'notice').textContent.trim();

describe('WarSelect creatable', () => {
  it('SELE-A08-F01 F02 offers and creates the typed text', async () => {
    const el = await creatable();
    await type(el, 'Gamma');
    expect(labels(el)).toEqual(['Create "Gamma"']);
    await press(el, 'Enter');
    expect(el.value).toBe('Gamma');
    expect(el.open).toBe(false);
  });
  it('SELE-A08-F03 F15 keeps created tags in the list', async () => {
    const el = await creatable({ multiple: true });
    await enter(el, 'Gamma');
    expect(el.value).toEqual(['Gamma']);
    expect(labels(el).join()).toContain('Gamma');
    expect(labels(el)).toHaveLength(3);
  });
  it('SELE-A08-F04 splits on separators while typing', async () => {
    const el = await creatable({ multiple: true, tokenSeparators: ',;' });
    await type(el, 'x,y;z');
    expect(el.value).toEqual(['x', 'y']);
    expect($<HTMLInputElement>(el, 'search').value).toBe('z');
  });
  it('SELE-A08-F05 splits a paste into tokens', async () => {
    const el = await creatable({ multiple: true, tokenSeparators: ',' });
    const event = new Event('paste', { cancelable: true });
    Object.assign(event, { clipboardData: { getData: () => 'a,b\nc' } });
    $(el, 'search').dispatchEvent(event);
    await settle(el);
    expect(el.value).toEqual(['a', 'b', 'c']);
  });
  it('SELE-A08-F06 creates on blur', async () => {
    const el = await creatable({ createOnBlur: true });
    await type(el, 'Gamma');
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(el.value).toBe('Gamma');
  });
  it('SELE-A08-F07 picks the existing option for a duplicate', async () => {
    const el = await creatable({ multiple: true, tokenSeparators: ',' });
    await type(el, ' alpha ,');
    expect(el.value).toEqual(['Alpha']);
  });
  it('SELE-A08-F08 normalises new values', async () => {
    const el = await creatable({
      normalizeCreated: (t: string) => t.trim().toUpperCase(),
    });
    await enter(el, 'gamma');
    expect(el.value).toBe('GAMMA');
  });
  it('SELE-A08-F09 rejects invalid values with a message', async () => {
    const el = await creatable({
      validateCreated: (t: string) => (t.includes('@') ? '' : 'Needs @'),
    });
    await enter(el, 'bob');
    expect(el.value).toBeNull();
    expect(notice(el)).toBe('Needs @');
  });
  it('SELE-A08-F10 limits the length', async () => {
    const el = await creatable({ minCreateLength: 3, maxCreateLength: 5 });
    await enter(el, 'ab');
    expect(notice(el)).toBe('Type at least 3 characters to create');
    await enter(el, 'abcdefg');
    expect(notice(el)).toBe('At most 5 characters');
  });
  it('SELE-A08-F11 hides the prompt when canCreate refuses', async () => {
    const el = await creatable({ canCreate: (t: string) => t.length > 2 });
    await type(el, 'zz');
    expect(labels(el)).toEqual([]);
  });
  it('SELE-A08-F12 builds the option with a factory', async () => {
    const el = await creatable({
      createOption: (t: string) => ({ value: `new-${t}`, label: t }),
    });
    const seen = events(el, 'war-create');
    await enter(el, 'Gamma');
    expect(el.value).toBe('new-Gamma');
    expect(seen).toHaveLength(1);
  });
  it('SELE-A08-F17 waits for an async factory', async () => {
    let done!: (option: string) => void;
    const el = await creatable({
      createOption: () => new Promise<string>((r) => (done = r)),
    });
    await enter(el, 'Gamma');
    expect($(el, 'message').textContent.trim()).toBe('Creating…');
    done('Gamma');
    await vi.waitFor(() => expect(el.value).toBe('Gamma'));
  });
  it('SELE-A08-F19 validates asynchronously', async () => {
    const el = await creatable({
      validateCreated: () => Promise.resolve('Taken'),
    });
    await enter(el, 'Gamma');
    await vi.waitFor(() => expect(notice(el)).toBe('Taken'));
  });
  it('SELE-A08-F21 can be vetoed and handled by the app', async () => {
    const el = await creatable();
    el.addEventListener('war-before-create', (e) => e.preventDefault());
    await enter(el, 'Gamma');
    expect(el.value).toBeNull();
  });
  it('SELE-A08-F22 keeps free text as the value', async () => {
    const el = await open({ freeText: true });
    await enter(el, 'Anything');
    expect(el.value).toBe('Anything');
  });
  it('SELE-A08-F24 submits created values and announces them', async () => {
    const el = await creatable({ required: true });
    await enter(el, 'Gamma');
    expect(el.checkValidity()).toBe(true);
    expect(announced(el)).toBe('Gamma created');
  });
});
