/** Rows added or removed while a save runs, then `reset(saved, { keepDirtyValues })`. */
import { afterEach, describe, expect, it } from 'vitest';
import { createMounted, updateSettled } from './war-form-test-kit.js';
import type { WarForm } from './war-form.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const rows = [{ title: 'a' }, { title: 'b' }];

/** A page that draws one input per row and reuses it by key. */
async function createRows(extra = '') {
  const form = await createMounted(
    { initialValues: { lines: rows, note: 'x' } },
    `<form><input name="note" />${extra}<div></div></form>`,
  );
  const list = form.fieldArray('lines');
  const inputs = new Map<string, HTMLInputElement>();
  const draw = () => {
    const next = list.items.map((item) => {
      const input = inputs.get(item.key) ?? document.createElement('input');
      inputs.set(item.key, input);
      input.setAttribute('name', `${item.path}.title`);
      return input;
    });
    form.querySelector('div')!.replaceChildren(...next);
  };
  form.subscribe(draw);
  draw();
  await updateSettled();
  return { form, list };
}

/** Sends the values, lets the page be edited, then rebases on what was sent. */
async function save(form: WarForm, edit: () => unknown, answer?: (sent: never) => object) {
  const sent = await form.getValues();
  await edit();
  await updateSettled();
  await form.reset(answer ? (answer(sent as never) as never) : sent, { keepDirtyValues: true });
  await updateSettled();
}

const getTitles = () =>
  [...document.querySelectorAll<HTMLInputElement>('div input')].map((input) => input.value);

describe('rows edited during a save', () => {
  it('keeps a row added meanwhile, as the only dirty one', async () => {
    const { form, list } = await createRows();
    await save(form, () => list.append({ title: 'c' }));
    expect(getTitles()).toEqual(['a', 'b', 'c']);
    expect((await form.getValues())['lines']).toEqual([...rows, { title: 'c' }]);
    expect(form.getInitialValues()['lines']).toEqual(rows);
    expect([form.isFieldDirty('lines[0].title'), form.isFieldDirty('lines[2].title')]).toEqual([
      false,
      true,
    ]);
  });

  it('keeps a row removed meanwhile removed', async () => {
    const { form, list } = await createRows();
    await save(form, () => list.remove(0));
    expect(getTitles()).toEqual(['b']);
    expect((await form.getValues())['lines']).toEqual([{ title: 'b' }]);
    expect(form.isFieldDirty('lines[0].title')).toBe(false);
    expect(form.isDirty).toBe(true);
  });

  it('is pristine when the server already has the rows added before the save', async () => {
    const { form, list } = await createRows();
    await list.append({ title: 'c' });
    await updateSettled();
    await save(form, () => undefined);
    expect(getTitles()).toEqual(['a', 'b', 'c']);
    expect(form.isDirty).toBe(false);
  });

  it('takes the server values of fields nobody edited meanwhile', async () => {
    const { form } = await createRows();
    await save(
      form,
      () => undefined,
      () => ({ lines: [{ title: 'A' }, { title: 'b' }], note: 'y' }),
    );
    expect(getTitles()).toEqual(['A', 'b']);
    expect((await form.getValues())['note']).toBe('y');
    expect(form.isDirty).toBe(false);
  });
});
