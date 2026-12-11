import { describe, expect, it } from 'vitest';
import {
  selectAdapterConformance,
  selectBindModel,
  selectBindValue,
  selectCreateCore,
  selectCreateDiagnostics,
  selectCreateIds,
  selectCreateRegistry,
  selectEntryCost,
  selectFormEntries,
  selectFormValid,
  selectHydrationMatches,
  selectIsland,
  selectParityMatrix,
  selectPortalPlan,
  selectRenderServer,
  selectSignal,
  selectStream,
  selectValueAccessor,
} from './select-core.js';

const users = [
  { id: 'u1', name: 'Ana' },
  { id: 'u2', name: 'Bo' },
];
const make = (extra = {}) =>
  selectCreateCore({ options: users, getValue: (u) => u.id, ...extra });

describe('WarSelect core and adapters', () => {
  it('works uncontrolled, controlled and multiple', () => {
    const core = make();
    core.select(1);
    expect(core.getSnapshot().value).toBe('u2');
    const seen: unknown[] = [];
    const controlled = make({
      value: 'u1',
      onChange: (v: unknown) => seen.push(v),
    });
    controlled.select(1);
    expect(controlled.getSnapshot().value).toBe('u1');
    expect(seen).toEqual(['u2']);
    const multi = selectCreateCore({
      options: users,
      getValue: (u) => u.id,
      multiple: true as const,
    });
    multi.select(0);
    multi.select(1);
    multi.select(0);
    expect(multi.getSnapshot().value).toEqual(['u2']);
  });

  it('binds v-model, value accessor, bind:value and signals', () => {
    const core = make();
    const emitted: unknown[] = [];
    selectBindModel(core, (e, v) => emitted.push([e, v]));
    core.select(0);
    expect(emitted).toEqual([['update:modelValue', 'u1']]);
    const cva = selectValueAccessor(make());
    const changes: unknown[] = [];
    cva.registerOnChange((v) => changes.push(v));
    cva.writeValue('u2');
    cva.setDisabledState(true);
    expect(changes).toEqual(['u2']);
    expect(cva.disabled).toBe(true);
    const [get, set] = selectBindValue(make());
    set('u1');
    expect(get()).toBe('u1');
    const c2 = make();
    const open = selectSignal(c2, (s) => s.open);
    let runs = 0;
    open.effect(() => (runs += 1));
    c2.select(0);
    c2.setOpen(true);
    c2.move(1);
    expect(runs).toBe(1);
  });

  it('compares adapters, ids and ssr output', () => {
    const adapter = () => {
      const c = make();
      return {
        run: (s: string[]) => (
          s.forEach((x) => c.select(Number(x))),
          String(c.getSnapshot().value)
        ),
      };
    };
    expect(
      selectParityMatrix({ react: adapter, vue: adapter }, ['1']).identical,
    ).toBe(true);
    const ids = selectCreateIds();
    expect(ids().trigger).toBe('war-select-1-trigger');
    expect(ids('mine').option(2)).toBe('mine-option-2');
    const props = {
      id: 'a',
      label: 'User',
      options: [{ value: '1', label: 'Ana <b>' }],
      value: '1',
    };
    const html = selectRenderServer(props);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('Ana &lt;b>'.replace('>', '&gt;'));
    expect(selectHydrationMatches(html, selectRenderServer(props))).toBe(true);
    expect(selectRenderServer({ ...props, native: true, name: 'u' })).toContain(
      '<option value="1" selected>',
    );
    expect(selectPortalPlan(false, true).mount).toBe(false);
    expect(selectPortalPlan(true, true).mount).toBe(true);
  });

  it('streams, hydrates islands, isolates registries and diagnoses', async () => {
    const chunks: string[] = [];
    for await (const chunk of selectStream(Promise.resolve(['a'])))
      chunks.push(chunk);
    expect(chunks[0]).toContain('skeleton');
    expect(chunks[1]).toBe('<ul><li>a</li></ul>');
    const got: string[] = [];
    const island = selectIsland(() => (e) => got.push(e));
    island.dispatch('click');
    expect(island.hydrated).toBe(false);
    expect(island.hydrate()).toEqual(['click']);
    expect(got).toEqual(['click']);
    const a = selectCreateRegistry('mfe-a');
    const b = selectCreateRegistry('mfe-b');
    expect(a.define('select')).toBe(true);
    expect(a.define('select')).toBe(false);
    expect(b.define('select')).toBe(true);
    expect(a.nextId()).toBe('mfe-a-1');
    const d = selectCreateDiagnostics(true);
    d.check({ value: '5', values: [5] });
    expect(d.warnings).toHaveLength(2);
    const prod = selectCreateDiagnostics(false);
    prod.check({});
    expect(prod.warnings).toEqual([]);
  });

  it('checks forms, conformance and entry cost', () => {
    expect(selectFormEntries('u', ['1', '2'])).toEqual([
      ['u', '1'],
      ['u', '2'],
    ]);
    expect(selectFormValid(true, [])).toBe(false);
    expect(selectEntryCost(['core', 'virtual'])).toBe(6000);
    const impl = () => {
      const c = selectCreateCore({
        options: [{ v: 'a' }, { v: 'b' }],
        getValue: (o) => o.v,
      });
      return {
        select: (i: number) => c.select(i),
        value: () => c.getSnapshot().value,
        open: () => c.getSnapshot().open,
        toggle: () => c.setOpen(!c.getSnapshot().open),
      };
    };
    expect(selectAdapterConformance(impl).every((r) => r.pass)).toBe(true);
  });
});
