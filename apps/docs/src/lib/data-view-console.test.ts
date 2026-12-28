/** The method console (DATA-A14-F07): every public method, its form and its answer. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../../../packages/components/src/components/data-view/war-data-view.js';
import { getField, parseArg, readArgs } from './data-view-console/args.js';
import emits from './data-view-console/emits.js';
import {
  callMethod,
  EVENTS,
  getFields,
  METHODS,
  NEEDS_ELEMENT,
  QUEUED,
  type Method,
} from './data-view-console/run.js';
import { renderConsole } from './data-view-console/view.js';

afterEach(() => document.body.replaceChildren());

type List = HTMLElement & Record<string, any>;
const wait = () => new Promise((done) => setTimeout(done, 10));
const getRows = () =>
  Array.from({ length: 100 }, (_, id) => ({
    id,
    name: `Item ${id}`,
    group: id % 2 ? 'odd' : 'even',
  }));

function create(): List {
  const element = document.createElement('war-data-view') as List;
  return Object.assign(element, {
    data: getRows(),
    keyField: 'id',
    selectionMode: 'multiple',
  });
}

/** A plain list, or one with editing, groups, a selection, a sort and a search. */
async function mount(isBusy: boolean): Promise<List> {
  const element = create();
  if (isBusy)
    Object.assign(element, {
      editing: { fields: [{ field: 'name', type: 'text' }] },
      groupBy: 'group',
      multiSort: true,
    });
  document.body.append(element);
  await element.updateComplete;
  await wait();
  if (isBusy) {
    element.selectKeys([2, 3]);
    element.addSortLevel('name');
    element.addSortLevel('id');
    element.setSearch('Item');
    await wait();
  }
  return element;
}

/** True when a value is one the written return type allows. */
function fits(value: unknown, type: string): boolean {
  if (/Promise</.test(type) && value instanceof Promise) return true;
  if (type === 'unknown' || type === 'WarDataViewTemplateResult') return true;
  if (value === undefined) return /\bvoid\b|\bundefined\b/.test(type);
  if (value === null) return /\bnull\b/.test(type);
  if (Array.isArray(value)) return /\[\]|^\[/.test(type);
  if (typeof value === 'string')
    return /\bstring\b|"|WarDataView(Key|Layout)\b/.test(type);
  if (typeof value === 'object')
    return /\{|Props|WarDataView|Record<|HTMLElement|CopyAnswer/.test(type);
  return new RegExp(`\\b(${typeof value}|WarDataViewKey)\\b`).test(type);
}

const SENDS = new Map(
  emits
    .trim()
    .split('\n')
    .map((line) => line.split('|') as [string, string]),
);

async function run(method: Method, isBusy: boolean) {
  const element = await mount(isBusy);
  const sent = new Set<string>();
  for (const name of EVENTS)
    element.addEventListener(name, () => sent.add(name.slice(4)));
  const outcome = callMethod(element, method);
  // A rejection is an answer: the type test is about what comes back.
  if ('value' in outcome && outcome.value instanceof Promise)
    outcome.value.catch(() => undefined);
  await wait();
  element.remove();
  return { outcome, sent };
}

describe('data-view method console', () => {
  it('runs every method, gets the documented type and the documented events', async () => {
    const faults: string[] = [];
    for (const method of METHODS) {
      const sent = new Set<string>();
      for (const isBusy of [false, true]) {
        const result = await run(method, isBusy);
        for (const name of result.sent) sent.add(name);
        if (!('value' in result.outcome))
          faults.push(`${method.name} ${JSON.stringify(result.outcome)}`);
        else {
          const { value } = result.outcome;
          if (!fits(value, method.returns))
            faults.push(
              `${method.name} returned ${typeof value}, not ${method.returns}`,
            );
        }
      }
      for (const name of SENDS.get(method.name)?.split(' ') ?? [])
        if (!sent.has(name)) faults.push(`${method.name} did not send ${name}`);
    }
    expect(faults).toEqual([]);
  }, 160_000);

  it('lists events only for methods that exist', () => {
    const names = new Set(METHODS.map((method) => method.name));
    expect([...SENDS.keys()].filter((name) => !names.has(name))).toEqual([]);
  });

  it('takes every method before the element is connected, or fails as said', async () => {
    const faults: string[] = [];
    for (const method of METHODS) {
      const outcome = callMethod(create(), method);
      let state = 'threw';
      if ('value' in outcome)
        state = await Promise.race([
          Promise.resolve(outcome.value).then(
            () => 'done',
            () => 'rejected',
          ),
          wait().then(() => 'waits'),
        ]);
      let said = 'done';
      if (QUEUED.includes(method.name)) said = 'waits';
      const failed = state === 'threw' || state === 'rejected';
      if (NEEDS_ELEMENT.includes(method.name)) {
        if (!failed) faults.push(`${method.name} ${state}`);
      } else if (
        state !== said &&
        !(state === 'rejected' && method.name === 'applyShareLink')
      )
        faults.push(`${method.name} ${state}`);
    }
    expect(faults).toEqual([]);
  }, 60_000);

  it('refuses a value the type does not take', () => {
    const number = getField({ name: 'index', type: 'number', optional: false });
    expect(parseArg(number, 'ten')).toEqual({
      error: 'index must be a number',
    });
    expect(parseArg(number, '')).toEqual({ error: 'index is required' });
    const list = getField({
      name: 'keys',
      type: 'WarDataViewKey[]',
      optional: false,
    });
    expect(parseArg(list, '{')).toEqual({ error: 'keys must be JSON' });
    expect(parseArg(list, '2')).toEqual({ error: 'keys must be a JSON array' });
    const choice = getField({
      name: 'direction',
      type: '"asc" | "desc"',
      optional: false,
    });
    expect(readArgs([choice], ['up'])).toEqual({
      error: 'direction must be one of asc, desc',
    });
  });

  it('opens on scrollToIndex, refuses a bad value and logs what a call sends', async () => {
    const element = await mount(false);
    renderConsole(document.body, element, true);
    const select = document.querySelector('select')!;
    expect(select.value).toBe('scrollToIndex');
    expect(select.options).toHaveLength(METHODS.length);
    const form = document.querySelector('form')!;
    const status = document.querySelector('[role="status"]')!;
    const spy = vi.spyOn(element, 'selectKeys');
    select.value = 'selectKeys';
    select.dispatchEvent(new Event('change'));
    const field = form.querySelector('textarea')!;
    field.value = 'nope';
    form.requestSubmit();
    expect(status.textContent).toBe('Not run: keys must be JSON');
    expect(spy).not.toHaveBeenCalled();
    field.value = '[2, 3]';
    form.requestSubmit();
    await vi.waitFor(() => expect(status.textContent).toBe('Returned 2'));
    expect(
      document.querySelector('[aria-label="Events sent"]')!.textContent,
    ).toContain('war-selection-change');
  });

  it('has a field for every parameter', () => {
    for (const method of METHODS)
      expect(getFields(method)).toHaveLength(method.params.length);
  });
});
