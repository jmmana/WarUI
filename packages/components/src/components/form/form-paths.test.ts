import { afterEach, describe, expect, it } from 'vitest';
import { resolveFieldPath } from './form-server-paths.js';
import {
  createMounted,
  getLines,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';
import type { WarForm } from './war-form.js';

const mount = (markup: string, props: Partial<WarForm> = {}) =>
  createMounted(props, markup);
afterEach(() => document.body.replaceChildren());

const fields = `<label>Zip <input name="address.zipCode"></label>
<fieldset data-war-array="items"><legend>Items</legend>
<div data-war-array="items[0]"><label>Quantity <input id="q0" name="items[0].qty"></label></div>
<div data-war-array="items[1]"><label>Quantity <input id="q1" name="items[1].qty"></label></div>
</fieldset>`;

describe('resolveFieldPath (FORM-A05-F15)', () => {
  it('reads dot, bracket and JSON pointer as the same field', () => {
    for (const name of [
      'items.2.name',
      'items[2].name',
      '/items/2/name',
      '#/items/2/name',
    ])
      expect(resolveFieldPath(name)).toBe('items[2].name');
  });
  it('keeps special characters and refuses unsafe names', () => {
    expect(resolveFieldPath('/a.b/c~1d~0')).toBe('a\\.b.c/d~');
    expect(resolveFieldPath('/__proto__/x')).toBe('');
    expect(resolveFieldPath('')).toBe('');
  });
});

describe('server paths in war-form (FORM-A05-F15)', () => {
  it('applies aliases before the mapper, which may drop', async () => {
    const seen: string[] = [];
    const form = await mount(fields, {
      fieldPathAliases: { '/shipping/zip_code': 'address.zip_code' },
      serverErrorMapper: (path: string) => {
        seen.push(path);
        if (path === 'internal') return null;
        return path.replace('zip_code', 'zipCode');
      },
    });
    await form.setExternalErrors({
      'shipping.zip_code': 'Bad zip',
      internal: 'Hidden',
    });
    await updateSettled();
    expect(seen).toEqual(['address.zip_code', 'internal']);
    expect(form.getErrors()).toEqual({ 'address.zipCode': ['Bad zip'] });
  });
  it('puts a row message on the closest row or list element', async () => {
    const form = await mount(fields);
    await form.setExternalErrors({
      '/items/1/price': 'No price',
      'items[7].qty': 'Gone',
    });
    await updateSettled();
    expect(form.getErrors()).toEqual({
      'items[1]': ['No price'],
      items: ['Gone'],
    });
    expect(getLines()).toEqual(
      expect.arrayContaining(['No price', 'Gone']),
    );
    await form.clearErrors({ source: 'server' });
    await updateSettled();
    expect(getLines().filter(Boolean)).toEqual([]);
  });
  it('names the row in the summary and links to its input', async () => {
    const form = await mount(fields, { errorSummary: true });
    await form.setExternalErrors({ 'items.1.qty': 'Too many' });
    await updateSettled();
    const link = form.shadowRoot!.querySelector<HTMLAnchorElement>('li a')!;
    expect(link.textContent).toContain('Row 2, Quantity');
    link.click();
    expect(document.activeElement?.id).toBe('q1');
  });
});

describe('pending checks (FORM-A05-F20)', () => {
  it('says its own text once, on a busy and described field', async () => {
    let finish = (): void => undefined;
    const form = await mount('<label>User <input name="user"></label>', {
      pendingMessage: 'Looking it up',
      validateOn: 'change',
      debounceMs: 0,
      fields: {
        user: {
          asyncValidators: [
            () =>
              new Promise<undefined>((resolve) => {
                finish = () => resolve(undefined);
              }),
          ],
        },
      },
    });
    const input = form.querySelector('input')!;
    await setTyped('input', 'a');
    await updateSettled();
    const line = form.querySelector('[data-war-pending]')!;
    const text = line.firstChild;
    expect(line.textContent).toBe('Looking it up');
    expect(input.getAttribute('aria-describedby')).toContain(line.id);
    expect(input.closest('label')!.getAttribute('aria-busy')).toBe('true');
    await setTyped('input', 'ab');
    await updateSettled();
    expect(line.firstChild).toBe(text);
    finish();
    await updateSettled();
    expect(line.textContent).toBe('');
    expect(input.getAttribute('aria-describedby') ?? '').not.toContain(line.id);
    expect(input.closest('label')!.hasAttribute('aria-busy')).toBe(false);
  });
});
