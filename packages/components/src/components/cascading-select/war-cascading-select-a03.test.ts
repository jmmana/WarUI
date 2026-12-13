import { afterEach, expect, test } from 'vitest';
import { cascadingSelectCheckState } from './cascading-model.js';
import {
  cascadingSelectAll,
  cascadingSelectClick,
  cascadingSelectMake as make,
  cascadingSelectPart,
} from './cascading-test-kit.js';

afterEach(() => document.body.replaceChildren());

const pick = async (
  el: Awaited<ReturnType<typeof make>>,
  ...labels: string[]
) => {
  for (const l of labels) await cascadingSelectClick(el, l);
};

test('CASC-A03-F01 single selection yields the ancestor path and fires change', async () => {
  const el = await make({ open: true });
  const seen: unknown[] = [];
  el.addEventListener('war-change', (e) =>
    seen.push((e as CustomEvent).detail),
  );
  await pick(el, 'Colombia', 'Antioquia', 'Medellín');
  expect(el.value).toEqual(['co', 'ant', 'med']);
  expect(seen).toHaveLength(1);
  el.setOptions([...el.options]);
  await el.updateComplete;
  expect(el.value).toEqual(['co', 'ant', 'med']);
  el.setValue(['mx', 'jal', 'gdl']);
  await el.updateComplete;
  expect(el.selectedNodes[0]!.label).toBe('Guadalajara');
});

test('CASC-A03-F02 converts between path, leaf, object and string values both ways', async () => {
  const el = await make({ value: ['co', 'ant', 'med'] });
  expect(el.selectedNodes[0]!.label).toBe('Medellín');
  for (const [mode, value] of [
    ['leaf', 'med'],
    ['string', 'co/ant/med'],
    [
      'object',
      {
        value: 'med',
        label: 'Medellín',
        path: ['co', 'ant', 'med'],
        labels: ['Colombia', 'Antioquia', 'Medellín'],
      },
    ],
  ] as const) {
    el.valueMode = mode;
    el.value = value;
    await el.updateComplete;
    expect(el.selectedNodes[0]!.label).toBe('Medellín');
    el.open = true;
    await el.updateComplete;
    await pick(el, 'México', 'Jalisco', 'Guadalajara');
    expect(el.value).toEqual(
      mode === 'object'
        ? expect.objectContaining({ value: 'gdl' })
        : mode === 'leaf'
          ? 'gdl'
          : 'mx/jal/gdl',
    );
  }
});

test('CASC-A03-F03 changeOnSelect picks parents and keeps the popup open', async () => {
  const el = await make({
    open: true,
    changeOnSelect: true,
    closeOnSelect: false,
  });
  await pick(el, 'Colombia');
  expect(el.value).toEqual(['co']);
  await pick(el, 'Antioquia');
  expect(el.value).toEqual(['co', 'ant']);
  expect(el.open).toBe(true);
});

test('CASC-A03-F04 multiple selection lists, removes and keeps order', async () => {
  const el = await make({ open: true, multiple: true });
  await pick(el, 'Colombia', 'Antioquia', 'Medellín');
  await pick(el, 'México', 'Jalisco', 'Guadalajara');
  expect(el.value).toEqual([
    ['co', 'ant', 'med'],
    ['mx', 'jal', 'gdl'],
  ]);
  const tags = cascadingSelectAll(el, '.tag');
  expect(tags).toHaveLength(2);
  tags[0]!.querySelector('button')!.click();
  await el.updateComplete;
  expect(el.value).toEqual([['mx', 'jal', 'gdl']]);
});

test('CASC-A03-F05 checking a parent checks its leaves and shows indeterminate parents', async () => {
  const el = await make({ open: true, multiple: true });
  await pick(el, 'Colombia', 'Antioquia', 'Medellín');
  const colombia = el.tree.roots[0]!;
  expect(cascadingSelectCheckState(colombia, el.selectedKeys, false)).toBe(
    'indeterminate',
  );
  cascadingSelectAll(el, '.option')[0]!.querySelector('input')!.click();
  await el.updateComplete;
  expect(cascadingSelectCheckState(colombia, el.selectedKeys, false)).toBe(
    'checked',
  );
  const strict = await make({
    open: true,
    multiple: true,
    checkStrictly: true,
  });
  strict.show();
  await strict.updateComplete;
  cascadingSelectAll(strict, '.option')[0]!.querySelector('input')!.click();
  await strict.updateComplete;
  expect(strict.value).toEqual([['co']]);
});

test('CASC-A03-F06 check strategy decides which nodes make the value', async () => {
  const leaf = await make({
    open: true,
    multiple: true,
    checkStrategy: 'child',
  });
  const parent = await make({
    open: true,
    multiple: true,
    checkStrategy: 'parent',
  });
  const all = await make({ open: true, multiple: true, checkStrategy: 'all' });
  for (const el of [leaf, parent, all])
    cascadingSelectAll(el, '.option')[0]!.querySelector('input')!.click();
  for (const el of [leaf, parent, all]) await el.updateComplete;
  expect((leaf.value as unknown[]).length).toBe(3);
  expect(parent.value).toEqual([['co']]);
  expect((all.value as unknown[]).length).toBe(6);
});

test('CASC-A03-F07 stops at the selection limit and reports it', async () => {
  const el = await make({ open: true, multiple: true, maxSelected: 1 });
  const hits: unknown[] = [];
  el.addEventListener('war-limitreached', (e) =>
    hits.push((e as CustomEvent).detail),
  );
  await pick(el, 'Colombia', 'Antioquia', 'Medellín', 'Envigado');
  expect(el.value).toEqual([['co', 'ant', 'med']]);
  expect(hits).toEqual([{ max: 1 }]);
});

test('CASC-A03-F08 clears and resets to the default value', async () => {
  const el = await make({
    clearable: true,
    defaultValue: ['mx', 'jal', 'gdl'],
  });
  expect(el.selectedNodes[0]!.label).toBe('Guadalajara');
  const events: string[] = [];
  el.addEventListener('war-change', (e) =>
    events.push((e as CustomEvent<{ source: string }>).detail.source),
  );
  cascadingSelectPart(el, '.clear')!.click();
  await el.updateComplete;
  expect(el.value).toBeNull();
  el.reset();
  await el.updateComplete;
  expect(el.selectedNodes[0]!.label).toBe('Guadalajara');
  expect(events).toEqual(['clear', 'reset']);
});

test('CASC-A03-F09 defaults seed the value, controlled values win and invalid ones are reported', async () => {
  const el = await make({
    controlled: true,
    value: ['co', 'ant', 'med'],
    open: true,
  });
  await pick(el, 'México', 'Jalisco', 'Guadalajara');
  expect(el.value).toEqual(['co', 'ant', 'med']);
  const bad: unknown[] = [];
  const odd = document.createElement('war-cascading-select');
  odd.addEventListener('war-invalidvalue', (e) =>
    bad.push((e as CustomEvent).detail),
  );
  odd.options = el.options;
  odd.value = ['zz'];
  document.body.append(odd);
  await odd.updateComplete;
  expect(bad).toHaveLength(1);
});

test('CASC-A03-F10 enforces required, custom rules and links the message to the field', async () => {
  const el = await make({ required: true, name: 'place' });
  const seen: boolean[] = [];
  el.addEventListener('war-validitychange', (e) =>
    seen.push((e as CustomEvent<{ valid: boolean }>).detail.valid),
  );
  expect(el.checkValidity()).toBe(false);
  el.reportValidity();
  await el.updateComplete;
  const field = cascadingSelectPart(el, '.field')!;
  const message = cascadingSelectPart(el, '[role="alert"]')!;
  expect(field.getAttribute('aria-describedby')).toBe(message.id);
  el.setValue(['mx', 'jal', 'gdl']);
  expect(el.checkValidity()).toBe(true);
  el.validators = [(v) => ((v as string[])[0] === 'mx' ? 'No Mexico' : null)];
  expect(el.checkValidity()).toBe(false);
  expect(seen).toEqual([true, false]);
});

test('CASC-A03-F11 resolves a partial value to its full path and flags ambiguity', async () => {
  const dupes = [
    { value: 'a', label: 'A', children: [{ value: 'x', label: 'X' }] },
    { value: 'b', label: 'B', children: [{ value: 'x', label: 'X' }] },
  ];
  const el = await make({ valueMode: 'leaf', value: 'x' }, dupes);
  expect(el.selectedNodes[0]!.key).toContain('x');
  const { cascadingSelectResolve } = await import('./cascading-model.js');
  expect(cascadingSelectResolve(el.tree.roots, ['x'])).toHaveLength(2);
  expect(cascadingSelectResolve(el.tree.roots, ['b', 'x'])).toHaveLength(1);
});

test('CASC-A03-F12 selects a whole branch or everything', async () => {
  const el = await make({ multiple: true, showSelectAll: true });
  el.selectBranch(['mx']);
  expect(el.value).toEqual([['mx', 'jal', 'gdl']]);
  el.selectAll();
  expect((el.value as unknown[]).length).toBe(4);
});
