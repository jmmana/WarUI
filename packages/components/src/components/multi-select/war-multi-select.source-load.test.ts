import { afterEach, describe, expect, it } from 'vitest';
import { provideFeatures } from '../../base/features.js';
import * as source from './features/source.js';
import { WarMultiSelect } from './war-multi-select.js';

const feature = WarMultiSelect.features['source'];
const real = feature.load;

/** A subclass with its own source feature, so a loaded module is not reused. */
function define(tag: string, load: typeof real): typeof WarMultiSelect {
  class Custom extends WarMultiSelect {
    static override features = { ...WarMultiSelect.features, source: { ...feature, load } };
  }
  customElements.define(tag, Custom);
  return Custom;
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const query = (el: WarMultiSelect, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);

describe('source feature loading', () => {
  afterEach(() => document.body.replaceChildren());

  it('shows loading and keeps the typed query until the chunk arrives', async () => {
    let release = (): void => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    const Delayed = define('war-multi-delayed', () => gate.then(real));
    const queries: string[] = [];
    const el = new Delayed();
    el.debounce = 0;
    el.dataSource = ({ query: text }) => {
      queries.push(text);
      return Promise.resolve(['ana']);
    };
    document.body.append(el);
    await flush();
    el.show();
    el.setSearchQuery('an');
    await flush();
    expect(query(el, '[part~=loading]')).not.toBeNull();
    expect(queries).toEqual([]);
    release();
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));
    await el.updateComplete;
    expect(queries).toContain('an');
    expect(query(el, '[part~=option]')).not.toBeNull();
  });

  it('tells a failed load and loads again on Retry', async () => {
    let fail = true;
    const Failing = define('war-multi-failing', () =>
      fail ? Promise.reject(new Error('offline')) : real(),
    );
    const el = new Failing();
    el.debounce = 0;
    el.dataSource = () => Promise.resolve(['ana']);
    document.body.append(el);
    el.show();
    await el.updateComplete;
    await flush();
    await el.updateComplete;
    expect(query(el, '[part~=retry]')).not.toBeNull();
    expect(query(el, '[part~=loading]')).toBeNull();
    fail = false;
    query(el, '[part~=retry]')!.click();
    await new Promise((resolve) => setTimeout(resolve, 20));
    await el.updateComplete;
    expect(query(el, '[part~=retry]')).toBeNull();
    expect(query(el, '[part~=option]')).not.toBeNull();
  });

  it.each(['open', 'mount', 'focus'] as const)(
    'fetches and keeps the query as with the source there from the start (fetchOn %s)',
    async (fetchOn) => {
      const run = async (isLate: boolean) => {
        let release = (): void => {};
        const gate = new Promise<void>((resolve) => (release = resolve));
        const tag = `war-multi-${fetchOn}-${isLate ? 'late' : 'ready'}`;
        const Custom = define(tag, () => (isLate ? gate.then(real) : real()));
        if (!isLate) provideFeatures(Custom, { source });
        const queries: string[] = [];
        const events: string[] = [];
        const el = new Custom();
        for (const name of ['war-input', 'war-change', 'war-open', 'war-opened'])
          el.addEventListener(name, () => events.push(name));
        el.debounce = 10;
        el.fetchOn = fetchOn;
        el.dataSource = ({ query: text }) => {
          queries.push(text);
          return Promise.resolve(['ana']);
        };
        document.body.append(el);
        await flush();
        el.show();
        el.setSearchQuery('an');
        await flush();
        release();
        await el.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 40));
        await el.updateComplete;
        const options = el.shadowRoot!.querySelectorAll('[part~=option]').length;
        el.remove();
        return { queries, events, options, query: el.getSearchQuery() };
      };
      const late = await run(true);
      const ready = await run(false);
      expect(late).toEqual(ready);
    },
  );

  it('does not search after the element leaves the page', async () => {
    const el = new WarMultiSelect();
    const searches: string[] = [];
    el.addEventListener('war-search', () => searches.push('search'));
    el.searchDebounce = 5;
    document.body.append(el);
    el.setSearchQuery('an');
    el.remove();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(searches).toEqual([]);
  });
});
