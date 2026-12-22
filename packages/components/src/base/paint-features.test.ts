/** The shared paint gate: delayed and failed loads, Retry, and a second request while loading. */
import { LitElement, html, type PropertyValues } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import { defineFeatures, featureModule } from './features.js';
import { loadPaintFeatures } from './paint-features.js';

interface Load {
  resolve: () => void;
  reject: () => void;
}

let serial = 0;

/** Mounts a host with two gated features whose loads the test settles by hand. */
function mount(props: Record<string, unknown> = {}) {
  const loads: Record<string, Load[]> = { a: [], b: [] };
  const load = (name: string) => () =>
    new Promise<object>((resolve, reject) => {
      loads[name]!.push({ resolve: () => resolve({}), reject: () => reject(new Error('offline')) });
    });
  class Host extends LitElement {
    static features = defineFeatures({
      a: { props: { first: undefined }, load: load('a') },
      b: { props: { second: undefined }, load: load('b') },
    });
    static override properties = { first: {}, second: {}, data: {} };
    declare first: unknown;
    declare second: unknown;
    declare data: unknown;
    failed = new Set<string>();
    painted: string[] = [];

    protected override scheduleUpdate(): void | Promise<unknown> {
      const hold = loadPaintFeatures(this, ['a', 'b'], this.failed);
      if (hold) return hold.then(() => this.scheduleUpdate());
      return super.scheduleUpdate();
    }

    protected override updated(_changed: PropertyValues): void {
      const loaded = ['a', 'b'].filter((name) => featureModule(this, name));
      this.painted.push(`${String(this.data)}:${loaded.join('')}`);
    }

    override render() {
      return html`${this.data}`;
    }
  }
  const tag = `paint-gate-${++serial}`;
  customElements.define(tag, Host);
  const host = Object.assign(document.createElement(tag) as Host, props);
  document.body.append(host);
  return { host, loads };
}

const wait = () => new Promise((done) => setTimeout(done, 10));

afterEach(() => document.body.replaceChildren());

describe('loadPaintFeatures', () => {
  it('holds the first paint until a delayed load arrives', async () => {
    const { host, loads } = mount({ first: 1, data: 'x' });
    await wait();
    expect(host.painted).toEqual([]);
    loads.a![0]!.resolve();
    await host.updateComplete;
    expect(host.painted).toEqual(['x:a']);
  });

  it('paints without a feature that failed and records it', async () => {
    const { host, loads } = mount({ first: 1, data: 'x' });
    await wait();
    loads.a![0]!.reject();
    await host.updateComplete;
    expect(host.painted).toEqual(['x:']);
    expect([...host.failed]).toEqual(['a']);
  });

  it('loads again on each Retry, records a second failure and never loops', async () => {
    const { host, loads } = mount({ first: 1 });
    await wait();
    loads.a![0]!.reject();
    await wait();
    host.failed.clear();
    host.requestUpdate();
    await wait();
    loads.a![1]!.reject();
    await wait();
    expect([...host.failed]).toEqual(['a']);
    expect(loads.a).toHaveLength(2);
    expect(host.painted.length).toBeLessThan(6);
  });

  it('holds the first paint for a property set while another feature loads', async () => {
    const { host, loads } = mount({ first: 1, data: 'x' });
    await wait();
    host.second = 2;
    loads.a![0]!.resolve();
    await wait();
    expect(host.painted).toEqual([]);
    loads.b![0]!.resolve();
    await host.updateComplete;
    expect(host.painted).toEqual(['x:ab']);
  });

  it('keeps painting new data while a later feature loads, then repaints with it', async () => {
    const { host, loads } = mount({ data: 'x' });
    await host.updateComplete;
    host.first = 1;
    await wait();
    host.data = 'y';
    await wait();
    host.second = 2;
    host.data = 'z';
    await wait();
    expect(host.painted.slice(-2)).toEqual(['y:', 'z:']);
    loads.a![0]!.resolve();
    loads.b![0]?.resolve();
    await wait();
    loads.b![0]?.resolve();
    await wait();
    expect(host.painted.at(-1)).toBe('z:ab');
  });
});
