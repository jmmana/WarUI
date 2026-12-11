import { afterEach, expect, test } from 'vitest';
import { mountGridSystem } from './grid-system-mount.js';

afterEach(() => document.body.replaceChildren());

test('GRIDS-A08-F10 prefixes coexist, repeat mounts work and disposal keeps caller content', async () => {
  const first = document.createElement('section');
  const second = document.createElement('section');
  document.body.append(first, second);
  const root = second.attachShadow({ mode: 'open' });
  const sentinel = document.createElement('p');
  first.append(sentinel);
  const a = mountGridSystem(first, {
    tagPrefix: 'team-a',
    properties: { label: 'Sales', items: [{ id: 'a', text: 'Revenue' }] },
  });
  const b = mountGridSystem(root, {
    tagPrefix: 'team-b',
    properties: { label: 'Orders', items: [{ id: 'b', text: 'Pending' }] },
  });
  const duplicate = mountGridSystem(first, { tagPrefix: 'team-a' });
  await Promise.all([
    a.element.updateComplete,
    b.element.updateComplete,
    duplicate.element.updateComplete,
  ]);
  expect(a.element.constructor).not.toBe(b.element.constructor);
  expect(a.element.constructor).toBe(duplicate.element.constructor);
  expect(
    a.element
      .shadowRoot!.querySelector('[role="list"]')!
      .getAttribute('aria-label'),
  ).toBe('Sales');
  expect(
    b.element
      .shadowRoot!.querySelector('[role="list"]')!
      .getAttribute('aria-label'),
  ).toBe('Orders');
  a.dispose();
  a.dispose();
  duplicate.dispose();
  b.dispose();
  expect([...first.children]).toEqual([sentinel]);
  expect(root.children).toHaveLength(0);
});

test('GRIDS-A08-F10 validates prefixes and refuses an unrelated registration', () => {
  expect(() =>
    mountGridSystem(document.body, { tagPrefix: 'bad prefix' }),
  ).toThrow(TypeError);
  customElements.define('occupied-grid-system', class extends HTMLElement {});
  expect(() =>
    mountGridSystem(document.body, { tagPrefix: 'occupied' }),
  ).toThrow('already registered');
  expect(document.body.children).toHaveLength(0);
});
