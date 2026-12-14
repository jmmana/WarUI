import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/search-box/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

it('renders every WarSearchBox example with the real element', async () => {
  const all = Object.values(modules);
  expect(all.length).toBe(132);
  for (const { default: example } of all) {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const field = target.querySelector('war-search-box');
    expect(field?.shadowRoot, example.featureId).toBeTruthy();
  }
});

it('runs every action of the interactive examples without errors', async () => {
  const errors: string[] = [];
  const onError = (event: ErrorEvent) => errors.push(event.message);
  const onReject = (reason: unknown) => errors.push(String(reason));
  window.addEventListener('error', onError);
  process.on('unhandledRejection', onReject);
  for (const { default: example } of Object.values(modules)) {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'auto' });
    for (const button of target.querySelectorAll<HTMLButtonElement>(
      'div > div > button',
    ))
      button.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    target.remove();
  }
  await new Promise((resolve) => setTimeout(resolve, 100));
  window.removeEventListener('error', onError);
  process.off('unhandledRejection', onReject);
  expect(errors).toEqual([]);
});

it('SEAR-A10-F10 renders two independent copies under different tags', async () => {
  const target = document.body.appendChild(document.createElement('div'));
  await modules['../examples/search-box/SEAR-A10-F10.ts']!.default.render(
    target,
    {},
  );
  const first = target.querySelector('war-search-box')!;
  const second = target.querySelector('acme-search-box')!;
  expect(second.shadowRoot).toBeTruthy();
  expect(second.localName).not.toBe(first.localName);
  expect(customElements.get('war-search-box')).toBeDefined();
});
