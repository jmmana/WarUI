// @vitest-environment happy-dom
import { expect, test } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/sidebar/*.ts',
  { eager: true },
);

test('every Sidebar ID renders the real component', async () => {
  const examples = Object.values(modules).map((module) => module.default);
  expect(examples).toHaveLength(132);
  for (const example of examples) {
    const target = document.createElement('div');
    document.body.append(target);
    await example.render(target, {});
    const element = target.querySelector('war-sidebar');
    expect(element?.shadowRoot, example.featureId).toBeTruthy();
    target.remove();
  }
});

test('SIDE-A06-F06 keeps a sidebar in a shadow root in sync through the channel', async () => {
  const target = document.createElement('div');
  document.body.append(target);
  await modules['../examples/sidebar/SIDE-A06-F06.ts']!.default.render(
    target,
    {},
  );
  const first = target.querySelector('war-sidebar') as HTMLElement & {
    active?: string;
  };
  const host = target.querySelector('[data-app="second"]')!;
  const second = host.shadowRoot!.querySelector(
    'war-sidebar',
  ) as HTMLElement & {
    active?: string;
  };
  expect(second).toBeTruthy();
  second.dispatchEvent(
    new CustomEvent('war-active-change', { detail: { id: 'users' } }),
  );
  expect(first.active).toBe('users');
  target.remove();
});

test('SIDE-A10-F10 renders a copy under another tag', async () => {
  const target = document.createElement('div');
  document.body.append(target);
  await modules['../examples/sidebar/SIDE-A10-F10.ts']!.default.render(
    target,
    {},
  );
  const copy = target.querySelector('acme-sidebar') as HTMLElement;
  expect(copy.shadowRoot).toBeTruthy();
  expect(customElements.get('war-sidebar')).toBeDefined();
  target.remove();
});
