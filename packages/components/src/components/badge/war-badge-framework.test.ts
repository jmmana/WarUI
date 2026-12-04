import { afterEach, describe, expect, expectTypeOf, test } from 'vitest';
import {
  applyBadgeBinding,
  badgeCountAdapter,
  badgeDataAdapter,
  badgeRowAdapter,
  listenBadge,
  registerBadge,
  type WarBadgeEventMap,
} from './framework.js';
import { interactWithBadge, readBadge, setBadgeData } from './testing.js';
import { WarBadge, type WarBadgeChangeDetail } from './war-badge.js';

afterEach(() => document.body.replaceChildren());

async function add(attributes: Record<string, string> = {}): Promise<WarBadge> {
  const badge = document.createElement('war-badge') as WarBadge;
  for (const [name, value] of Object.entries(attributes))
    badge.setAttribute(name, value);
  document.body.append(badge);
  await badge.updateComplete;
  return badge;
}

function base(badge: Element): Element | null {
  return badge.shadowRoot?.querySelector('[part="base"]') ?? null;
}

describe('BADG-A08-F01 plain JavaScript', () => {
  test('attributes and properties stay in sync', async () => {
    const badge = await add({ variant: 'success', value: '3' });
    expect(badge.variant).toBe('success');
    expect(badge.value).toBe(3);
    badge.variant = 'danger';
    badge.value = 7;
    await badge.updateComplete;
    expect(badge.getAttribute('variant')).toBe('danger');
    expect(badge.getAttribute('value')).toBe('7');
    badge.setAttribute('value', '9');
    await badge.updateComplete;
    expect(badge.value).toBe(9);
  });

  test('events are standard custom events that bubble and are composed', async () => {
    const badge = await add({ value: '1' });
    const seen: Event[] = [];
    document.body.addEventListener('war-change', (event) => seen.push(event));
    badge.increment();
    expect(seen).toHaveLength(1);
    expect(seen[0]).toBeInstanceOf(CustomEvent);
    expect(seen[0]).toMatchObject({ bubbles: true, composed: true });
  });

  test('upgrades late and keeps its content readable before that', async () => {
    document.body.innerHTML = '<late-badge variant="info">5</late-badge>';
    const element = document.body.firstElementChild as HTMLElement;
    expect(element).not.toBeInstanceOf(WarBadge);
    expect(element.textContent).toBe('5');
    registerBadge({ prefix: 'late' });
    expect(element).toBeInstanceOf(WarBadge);
    await (element as WarBadge).updateComplete;
    expect(element.shadowRoot?.querySelector('[part="base"]')).not.toBeNull();
    expect(element.textContent).toBe('5');
  });

  test('cloned and moved nodes keep working', async () => {
    const badge = await add({ value: '2', status: 'online' });
    const clone = badge.cloneNode(true) as WarBadge;
    const section = document.createElement('section');
    document.body.append(section);
    section.append(badge, clone);
    await clone.updateComplete;
    expect(clone.value).toBe(2);
    expect(clone.status).toBe('online');
    const changes: number[] = [];
    section.addEventListener('war-change', (event) =>
      changes.push((event as CustomEvent<WarBadgeChangeDetail>).detail.value),
    );
    clone.increment();
    badge.increment(2);
    expect(changes).toEqual([3, 4]);
  });

  test('a plain badge adds no role of its own', async () => {
    const badge = await add({ text: 'New' });
    expect(badge.getAttribute('role')).toBeNull();
    expect(badge.shadowRoot?.textContent).toContain('New');
  });
});

describe('BADG-A08-F02..F04 controlled state without loops', () => {
  test('a host-driven value emits no event, so bound state never loops', async () => {
    const badge = await add({ value: '1' });
    let events = 0;
    badge.addEventListener('war-change', () => events++);
    for (const value of [2, 3, 4, 5, 6]) badge.value = value;
    await badge.updateComplete;
    expect(events).toBe(0);
    expect(badge.value).toBe(6);
  });

  test('a controlled host follows the component through war-change', async () => {
    const badge = await add({ value: '0' });
    let state = 0;
    listenBadge(badge, 'war-change', ({ detail }) => {
      state = detail.value;
      badge.value = state; // writing the same value back must not emit again
    });
    let events = 0;
    badge.addEventListener('war-change', () => events++);
    badge.increment(2);
    badge.decrement();
    await badge.updateComplete;
    expect(state).toBe(1);
    expect(badge.value).toBe(1);
    expect(events).toBe(2);
  });

  test('mounting and unmounting twice is safe (strict rendering)', async () => {
    const badge = await add({ value: '1' });
    document.body.append(badge);
    badge.remove();
    document.body.append(badge);
    await badge.updateComplete;
    let events = 0;
    badge.addEventListener('war-change', () => events++);
    badge.increment();
    expect(events).toBe(1);
  });

  test('disabled and dismissed state follow the property', async () => {
    const badge = await add({ value: '1', dismissible: '' });
    badge.disabled = true;
    await badge.updateComplete;
    expect(badge.dismiss()).toBe(false);
    badge.disabled = false;
    expect(badge.dismiss()).toBe(true);
    expect(badge.restore()).toBe(true);
    expect(badge.reset()).toBe(0);
  });
});

describe('BADG-A08-F05..F07 rendering without scripts', () => {
  test('server markup is readable before the upgrade and matches afterwards', async () => {
    document.body.innerHTML = '<ssr-badge>12</ssr-badge>';
    const element = document.body.firstElementChild as HTMLElement;
    const before = element.textContent;
    registerBadge({ prefix: 'ssr' });
    await (element as WarBadge).updateComplete;
    expect(element.textContent).toBe(before);
    expect(element.shadowRoot?.querySelector('slot')).not.toBeNull();
  });

  test('the same input renders the same output in every locale', async () => {
    const outputs: (string | undefined)[] = [];
    for (const lang of ['en', 'es', 'ar']) {
      const wrapper = document.createElement('div');
      wrapper.lang = lang;
      const badge = document.createElement('war-badge') as WarBadge;
      badge.value = 120;
      wrapper.append(badge);
      document.body.append(wrapper);
      await badge.updateComplete;
      outputs.push(base(badge)?.textContent?.replace(/\s+/g, ' ').trim());
    }
    expect(new Set(outputs).size).toBe(1);
    expect(outputs[0]).toContain('99+');
  });

  test('browser features start on the client only', async () => {
    const badge = document.createElement('war-badge') as WarBadge;
    badge.setAttribute('persist-key', 'ssr-check');
    badge.value = 5;
    expect(badge.shadowRoot?.querySelector('[part="base"]') ?? null).toBeNull();
    document.body.append(badge);
    await badge.updateComplete;
    expect(base(badge)).not.toBeNull();
  });
});

describe('BADG-A08-F08 typed API and events', () => {
  test('event details are typed and flow through the helper', async () => {
    const badge = await add({ value: '1', dismissible: '' });
    expectTypeOf<WarBadgeEventMap['war-change']>().toEqualTypeOf<
      CustomEvent<WarBadgeChangeDetail>
    >();
    expectTypeOf<WarBadgeEventMap['war-dismiss']['detail']>().toEqualTypeOf<{
      value: number | null;
    }>();
    const details: string[] = [];
    const stop = listenBadge(badge, 'war-change', ({ detail }) => {
      expectTypeOf(detail.reason).toBeString();
      details.push(`${detail.previous}->${detail.value}:${detail.reason}`);
    });
    badge.increment();
    stop();
    badge.increment();
    expect(details).toEqual(['1->2:increment']);
    let dismissed: number | null | undefined;
    listenBadge(badge, 'war-dismiss', ({ detail }) => (dismissed = detail.value));
    badge.dismiss();
    expect(dismissed).toBe(3);
  });

  test('accessibility properties are part of the typed API', () => {
    expectTypeOf<WarBadge['label']>().toBeString();
    expectTypeOf<WarBadge['dismissLabel']>().toBeString();
    expectTypeOf<WarBadge['announce']>().toBeBoolean();
  });
});

describe('BADG-A08-F09 data adapters', () => {
  test('the count adapter converts both ways and keeps the old value for null', () => {
    const adapter = badgeCountAdapter();
    expect(adapter.toModel(4)).toEqual({ value: 4 });
    expect(adapter.toModel(null)).toEqual({});
    expect(adapter.fromModel({ value: 8 }, 4)).toBe(8);
    expect(adapter.fromModel({}, 4)).toBe(4);
  });

  test('the row adapter maps fields and preserves the rest of the row', () => {
    interface Row {
      unread: number;
      name: string;
      id: string;
    }
    const adapter = badgeRowAdapter<Row>({ value: 'unread', label: 'name' });
    const row: Row = { unread: 2, name: 'Inbox', id: 'x1' };
    expect(adapter.toModel(row)).toEqual({ value: 2, label: 'Inbox' });
    const next = adapter.fromModel({ value: 5 }, row);
    expect(next).toEqual({ unread: 5, name: 'Inbox', id: 'x1' });
    expect(row.unread).toBe(2);
    expect(adapter.toModel({ ...row, unread: Number.NaN }).value).toBeNaN();
    expect(adapter.toModel({ ...row, name: undefined } as unknown as Row)).toEqual({
      value: 2,
    });
  });

  test('custom adapters work for nested API responses and drive the badge', async () => {
    interface Response {
      meta: { cursor: string };
      data: { open: number };
    }
    const adapter = badgeDataAdapter<Response>(
      ({ data }) => ({ value: data.open }),
      (data, model) =>
        model.value === undefined ? data : { ...data, data: { open: model.value } },
    );
    const response: Response = { meta: { cursor: 'c1' }, data: { open: 6 } };
    const badge = await add();
    applyBadgeBinding(badge, adapter.toModel(response));
    await badge.updateComplete;
    expect(badge.value).toBe(6);
    badge.increment();
    const next = adapter.fromModel({ value: badge.value }, response);
    expect(next).toEqual({ meta: { cursor: 'c1' }, data: { open: 7 } });
  });

  test('the display does not depend on the adapter', async () => {
    const direct = await add();
    direct.value = 4;
    const adapted = await add();
    applyBadgeBinding(adapted, badgeCountAdapter().toModel(4));
    await Promise.all([direct.updateComplete, adapted.updateComplete]);
    expect(base(adapted)?.outerHTML).toBe(base(direct)?.outerHTML);
  });
});

describe('BADG-A08-F10 prefixes and scoped registration', () => {
  test('registration is idempotent and prefixes are independent', async () => {
    const first = registerBadge({ prefix: 'team-a' });
    expect(first).toBe('team-a-badge');
    expect(registerBadge({ prefix: 'team-a' })).toBe(first);
    const second = registerBadge({ prefix: 'team-b' });
    expect(customElements.get(first)).not.toBe(customElements.get(second));
    expect(registerBadge()).toBe('war-badge');
    expect(customElements.get('war-badge')).toBe(WarBadge);
    const a = document.createElement(first) as WarBadge;
    const b = document.createElement(second) as WarBadge;
    const standard = await add({ value: '3' });
    document.body.append(a, b);
    a.value = 3;
    b.value = 1;
    await Promise.all([a.updateComplete, b.updateComplete]);
    a.increment();
    expect(a.value).toBe(4);
    expect(b.value).toBe(1);
    expect(standard.value).toBe(3);
  });

  test('semantics are identical in each version', async () => {
    const tag = registerBadge({ prefix: 'twin' });
    const prefixed = document.createElement(tag) as WarBadge;
    const standard = document.createElement('war-badge') as WarBadge;
    for (const badge of [prefixed, standard]) {
      badge.setAttribute('label', 'Unread');
      badge.value = 4;
      document.body.append(badge);
    }
    await Promise.all([prefixed.updateComplete, standard.updateComplete]);
    expect(base(prefixed)?.outerHTML).toBe(base(standard)?.outerHTML);
  });

  test('a prefixed version aggregates its own children', async () => {
    const tag = registerBadge({ prefix: 'sum' });
    const group = document.createElement('div');
    group.id = 'sum-group';
    const one = document.createElement(tag);
    one.setAttribute('value', '2');
    const two = document.createElement(tag);
    two.setAttribute('value', '3');
    group.append(one, two);
    const total = document.createElement(tag) as WarBadge;
    total.setAttribute('aggregate', '#sum-group');
    document.body.append(group, total);
    await total.updateComplete;
    expect(total.value).toBe(5);
  });

  test('removing a badge leaves no listeners or elements behind', async () => {
    const badge = await add({ value: '1' });
    let events = 0;
    const stop = listenBadge(badge, 'war-change', () => events++);
    badge.remove();
    stop();
    badge.increment();
    expect(events).toBe(0);
    expect(document.body.children).toHaveLength(0);
  });
});

describe('BADG-A08-F12 testing helpers', () => {
  test('setBadgeData sets the public model and waits for the update', async () => {
    const badge = await add();
    await setBadgeData(badge, { value: 3, status: 'online', variant: 'success' });
    expect(readBadge(badge)).toMatchObject({ value: 3, dismissed: false });
    expect(base(badge)?.textContent).toContain('3');
  });

  test('interactWithBadge runs public actions and returns the change detail', async () => {
    const badge = await add({ value: '2', dismissible: '' });
    expect(interactWithBadge(badge, 'increment', 3)).toEqual({
      result: 5,
      change: { value: 5, previous: 2, reason: 'increment' },
    });
    expect(interactWithBadge(badge, 'decrement')).toMatchObject({ result: 4 });
    expect(interactWithBadge(badge, 'clear')).toMatchObject({
      result: true,
      change: { reason: 'clear' },
    });
    expect(interactWithBadge(badge, 'clear')).toEqual({ result: false });
    expect(interactWithBadge(badge, 'dismiss')).toEqual({ result: true });
    expect(readBadge(badge).dismissed).toBe(true);
    expect(interactWithBadge(badge, 'restore')).toEqual({ result: true });
    expect(interactWithBadge(badge, 'reset')).toEqual({ result: 0 });
  });

  test('the helpers read no internal markup', async () => {
    const badge = await add({ value: '1' });
    const spy = Object.getOwnPropertyDescriptor(badge, 'shadowRoot');
    await setBadgeData(badge, { value: 2 });
    interactWithBadge(badge, 'increment');
    expect(spy).toBeUndefined();
    expect(readBadge(badge).value).toBe(3);
  });
});
