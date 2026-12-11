import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  autoCompleteGraphQLAdapter,
  autoCompleteODataAdapter,
  autoCompleteRestAdapter,
} from './autocomplete-adapters.js';
import { WarAutocomplete } from './war-autocomplete.js';

const flush = async (el: WarAutocomplete): Promise<void> => {
  for (let i = 0; i < 8; i++) {
    await Promise.resolve();
    await el.updateComplete;
  }
};
async function create(
  setup: (el: WarAutocomplete) => void,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.debounce = 0;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
async function type(el: WarAutocomplete, text: string): Promise<void> {
  const field = el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await flush(el);
}
const texts = (el: WarAutocomplete): string[] =>
  [...el.shadowRoot!.querySelectorAll('[role=option]')].map((o) =>
    o.textContent.trim(),
  );
const json = (body: unknown) =>
  vi.fn(() =>
    Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(body),
    }),
  );

afterEach(() => document.body.replaceChildren());

describe('A02 adapters, cache, hooks and streaming', () => {
  it('F18 a custom adapter feeds the list and receives extraParams', async () => {
    const fetch = vi.fn((r: { query: string; extraParams?: unknown }) =>
      Promise.resolve({ items: [`${r.query}-1`, `${r.query}-2`] }),
    );
    const el = await create((e) => {
      e.adapter = { capabilities: {}, fetch };
      e.extraParams = { tenant: 'a' };
    });
    await type(el, 'ab');
    expect(texts(el)).toEqual(['ab-1', 'ab-2']);
    expect(fetch.mock.calls[0]?.[0].extraParams).toEqual({ tenant: 'a' });
  });

  it('F19 the REST adapter reads itemsPath and builds the query string', async () => {
    const f = json({ data: { rows: ['Ram', 'Rye'] } });
    const el = await create((e) => {
      e.adapter = autoCompleteRestAdapter({
        url: 'https://api.test/items',
        queryParam: 'search',
        itemsPath: 'data.rows',
        fetch: f as never,
      });
    });
    await type(el, 'r');
    expect(texts(el)).toEqual(['Ram', 'Rye']);
    expect(String(f.mock.calls[0]?.[0] as unknown)).toContain('search=r');
  });

  it('F20 the OData adapter escapes the query in $filter', async () => {
    const f = json({ value: ['Anna'] });
    const el = await create((e) => {
      e.adapter = autoCompleteODataAdapter({
        serviceUrl: 'https://odata.test',
        entitySet: 'People',
        fetch: f as never,
      });
    });
    await type(el, "o'n");
    const url = decodeURIComponent(String(f.mock.calls[0]?.[0]));
    expect(url).toContain("o''n");
    expect(url).toContain('$filter');
  });

  it('F21 the GraphQL adapter posts the document and reads itemsPath', async () => {
    const f = json({ data: { cities: ['Lima', 'Lyon'] } });
    const el = await create((e) => {
      e.adapter = autoCompleteGraphQLAdapter({
        endpoint: 'https://gql.test',
        document: 'query($q:String){cities(q:$q)}',
        variables: (r) => ({ q: r.query }),
        itemsPath: 'cities',
        fetch: f as never,
      });
    });
    await type(el, 'l');
    expect(texts(el)).toEqual(['Lima', 'Lyon']);
  });

  it('F22 hooks change the request, the response and the items', async () => {
    const seen: string[] = [];
    const el = await create((e) => {
      e.adapter = {
        capabilities: {},
        fetch: (r) => {
          seen.push(r.query);
          return Promise.resolve({ items: ['a', 'b'] });
        },
      };
      e.hooks = {
        beforeRequest: (r) => ({ ...r, query: `${r.query}!` }),
        transformItems: (items) => items.map((i) => String(i).toUpperCase()),
      };
    });
    await type(el, 'x');
    expect(seen).toEqual(['x!']);
    expect(texts(el)).toEqual(['A', 'B']);
  });

  it('F12 caches results until clearCache()', async () => {
    const fetch = vi.fn(() => Promise.resolve({ items: ['one'] }));
    const el = await create((e) => {
      e.dataSource = fetch;
      e.cache = true;
    });
    await type(el, 'q');
    await type(el, 'z');
    await type(el, 'q');
    expect(fetch).toHaveBeenCalledTimes(2);
    el.clearCache();
    await type(el, 'z');
    await type(el, 'q');
    expect(fetch.mock.calls.length).toBeGreaterThan(2);
  });

  it('F13 a subscribable source pushes results', async () => {
    let push: (items: string[]) => void = () => undefined;
    const el = await create((e) => {
      e.dataSource = {
        subscribe: (o: { next: (v: string[]) => void }) => {
          push = o.next;
          return { unsubscribe: () => undefined };
        },
      } as never;
    });
    await type(el, 'a');
    push(['Live 1']);
    await flush(el);
    expect(texts(el)).toEqual(['Live 1']);
  });

  it('F14 an async iterable streams batches and emits war-batch', async () => {
    const batches: number[] = [];
    const el = await create((e) => {
      e.streamMode = 'append';
      e.dataSource = async function* () {
        await Promise.resolve();
        yield ['a', 'b'];
        yield ['c'];
      } as never;
    });
    el.addEventListener('war-batch', (e) =>
      batches.push((e as CustomEvent<{ count: number }>).detail.count),
    );
    await type(el, 'x');
    expect(texts(el)).toEqual(['a', 'b', 'c']);
    expect(batches.length).toBeGreaterThan(0);
  });
});

describe('A02 accessors', () => {
  it('F04 function accessors and nested text paths', async () => {
    const rows = [
      { id: 1, owner: { name: 'Ada' } },
      { id: 2, owner: { name: 'Bo' } },
    ];
    const byFn = await create((e) => {
      e.options = rows;
      e.textAccessor = (r) => (r as (typeof rows)[number]).owner.name;
      e.valueAccessor = (r) => (r as (typeof rows)[number]).id;
    });
    byFn.show();
    await flush(byFn);
    expect(texts(byFn)).toEqual(['Ada', 'Bo']);
    const byPath = await create((e) => {
      e.options = rows;
      e.textField = 'owner.name';
    });
    byPath.show();
    await flush(byPath);
    expect(texts(byPath)).toEqual(['Ada', 'Bo']);
  });
  it('F02 itemToString normalizes mixed primitives', async () => {
    const el = await create((e) => {
      e.options = ['a', 2, true];
      e.itemToString = (i) => `<${String(i)}>`;
    });
    el.show();
    await flush(el);
    expect(texts(el)).toEqual(['<a>', '<2>', '<true>']);
  });
});
