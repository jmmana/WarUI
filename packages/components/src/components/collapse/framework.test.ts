import { afterEach, expect, expectTypeOf, test } from 'vitest';
import {
  collapseBooleanAdapter,
  collapseDataAdapter,
  collapseEventNames,
  collapseRecordAdapter,
  registerCollapse,
  renderCollapseHtml,
  type WarCollapseEventMap,
} from './framework.js';
import {
  interactWithCollapse,
  readCollapseState,
  setCollapseData,
} from './testing.js';
import { WarCollapse } from './war-collapse.js';

afterEach(() => document.body.replaceChildren());

async function mount(): Promise<WarCollapse> {
  const element = new WarCollapse();
  element.duration = 0;
  element.label = 'Details';
  element.textContent = 'Body';
  document.body.append(element);
  await element.updateComplete;
  return element;
}

test('COLL-A08-F01 works as a standard element: attributes, properties, events, clones and moves', async () => {
  const element = document.createElement('war-collapse');
  element.setAttribute('label', 'Plain');
  element.setAttribute('open', '');
  document.body.append(element);
  await element.updateComplete;
  expect(element.open).toBe(true);
  element.open = false;
  await element.updateComplete;
  expect(element.hasAttribute('open')).toBe(false);
  const clone = element.cloneNode(true) as WarCollapse;
  const other = document.createElement('section');
  document.body.append(other);
  other.append(element, clone);
  await clone.updateComplete;
  const seen: string[] = [];
  other.addEventListener('war-toggle', (event) =>
    seen.push(String(event.detail.open)),
  );
  await clone.toggle(true);
  await element.toggle(true);
  expect(seen).toEqual(['true', 'true']);
  expect(clone.open).toBe(true);
});

test('COLL-A08-F01 upgrades late: markup parsed before registration keeps its state', async () => {
  const host = document.createElement('div');
  host.innerHTML = '<war-collapse open label="Late"><p>Body</p></war-collapse>';
  document.body.append(host);
  const element = host.firstElementChild as WarCollapse;
  await customElements.whenDefined('war-collapse');
  await element.updateComplete;
  expect(element.open).toBe(true);
  expect(element.triggerButton?.getAttribute('aria-expanded')).toBe('true');
});

test('COLL-A08-F07 static markup shows the same text before and after upgrade in every locale', async () => {
  for (const [lang, dir, label] of [
    ['en', 'ltr', 'Order <details>'],
    ['fr', 'ltr', 'Détails'],
    ['ar', 'rtl', 'التفاصيل'],
  ] as const) {
    const html = renderCollapseHtml({
      label,
      content: 'Body & more',
      open: true,
      lang,
      dir,
      tag: 'section',
    });
    expect(html).toBe(
      renderCollapseHtml({
        label,
        content: 'Body & more',
        open: true,
        lang,
        dir,
        tag: 'section',
      }),
    );
    const host = document.createElement('div');
    host.innerHTML = renderCollapseHtml({
      label,
      content: 'Body & more',
      open: true,
      lang,
      dir,
    });
    document.body.append(host);
    const element = host.firstElementChild as WarCollapse;
    const before = element.textContent;
    expect(before).toContain(label);
    await element.updateComplete;
    expect(element.textContent).toBe(before);
    expect(element.open).toBe(true);
    expect(element.getAttribute('dir')).toBe(dir);
    expect(host.querySelector('script')).toBeNull();
    host.remove();
  }
});

test('COLL-A08-F07 escapes hostile text', () => {
  const html = renderCollapseHtml({
    label: '<img src=x onerror=1>',
    content: '"><script>',
    lang: '"x',
  });
  expect(html).not.toMatch(/<img|<script/);
  expect(html).toContain('&lt;img');
});

test('COLL-A08-F08 types cover every event with its detail', () => {
  expectTypeOf<
    WarCollapseEventMap['war-toggle']['detail']['open']
  >().toEqualTypeOf<boolean>();
  expectTypeOf<
    WarCollapseEventMap['war-navigate']['detail']['move']
  >().toEqualTypeOf<'previous' | 'next'>();
  expectTypeOf<HTMLElementEventMap['war-toggle']>().toEqualTypeOf<
    WarCollapseEventMap['war-toggle']
  >();
  expect(new Set(collapseEventNames).size).toBe(collapseEventNames.length);
  expect(collapseEventNames).toHaveLength(12);
  for (const name of collapseEventNames) {
    expectTypeOf<keyof HTMLElementEventMap>().toMatchTypeOf<string>();
    expect(name.startsWith('war-')).toBe(true);
  }
  expectTypeOf<WarCollapse['open']>().toEqualTypeOf<boolean | undefined>();
  expectTypeOf<WarCollapse['label']>().toEqualTypeOf<string>();
});

test('COLL-A08-F09 adapters convert both ways and handle lossy and null input', () => {
  const bool = collapseBooleanAdapter();
  expect(bool.toModel(null)).toEqual({});
  expect(bool.fromModel({}, null)).toBeNull();
  expect(bool.fromModel(bool.toModel(true), false)).toBe(true);
  const row = collapseRecordAdapter<{
    id: number;
    expanded: string;
    title: string | null;
  }>({
    open: 'expanded',
    label: 'title',
  });
  const source = { id: 7, expanded: 'true', title: null };
  expect(row.toModel(source)).toEqual({ open: true });
  expect(row.fromModel({ open: false, label: 'New' }, source)).toEqual({
    id: 7,
    expanded: false,
    title: 'New',
  });
  const nested = collapseDataAdapter<{ meta: string; ui: { shown: boolean } }>(
    (data) => ({ open: data.ui.shown }),
    (data, model) => ({ ...data, ui: { shown: model.open ?? data.ui.shown } }),
  );
  const data = { meta: 'x', ui: { shown: false } };
  expect(nested.fromModel({ open: true }, data)).toEqual({
    meta: 'x',
    ui: { shown: true },
  });
  expect(data.ui.shown).toBe(false);
  const lossy = collapseRecordAdapter<{ a: unknown }>({ open: 'a' });
  expect(lossy.toModel({ a: 'maybe' })).toEqual({});
  expect(lossy.toModel({ a: 0 })).toEqual({ open: false });
});

test('COLL-A08-F10 registers under a prefix without clashes and stays idempotent', async () => {
  const tag = registerCollapse({ prefix: 'integration' });
  expect(tag).toBe('integration-collapse');
  expect(registerCollapse({ prefix: 'integration' })).toBe(tag);
  expect(registerCollapse()).toBe('war-collapse');
  const prefixed = document.createElement(tag) as WarCollapse;
  const standard = document.createElement('war-collapse');
  prefixed.label = 'Prefixed';
  standard.label = 'Standard';
  document.body.append(prefixed, standard);
  await Promise.all([prefixed.updateComplete, standard.updateComplete]);
  expect(prefixed).toBeInstanceOf(WarCollapse);
  await prefixed.toggle(true);
  expect(prefixed.open).toBe(true);
  expect(standard.open).not.toBe(true);
  const container = document.createElement('section');
  container.append(prefixed);
  document.body.append(container);
  container.replaceChildren();
  expect(container.childElementCount).toBe(0);
  const scoped =
    document.implementation.createHTMLDocument().defaultView?.customElements;
  if (scoped)
    expect(registerCollapse({ prefix: 'iso', registry: scoped })).toBe(
      'iso-collapse',
    );
});

test('COLL-A08-F12 helpers set data, interact and read state without internal selectors', async () => {
  const element = await mount();
  await setCollapseData(element, { open: true, label: 'Renamed' });
  expect(readCollapseState(element)).toMatchObject({
    open: true,
    disabled: false,
  });
  const detail = interactWithCollapse(element);
  expect(detail).toMatchObject({
    open: false,
    previous: true,
    source: 'trigger',
  });
  await element.updateComplete;
  expect(readCollapseState(element).open).toBe(false);
  await setCollapseData(element, { disabled: true });
  expect(interactWithCollapse(element)).toBeUndefined();
  expect(readCollapseState(element).disabled).toBe(true);
});
