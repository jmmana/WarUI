import { expect, test, vi } from 'vitest';
import {
  warButtonAdapterDescriptors,
  warButtonCanActivate,
  warButtonCheckAdapterDescriptor,
  warButtonGuardedActivate,
  warButtonIsIconOnly,
  warButtonMergeClasses,
  warButtonReferenceSubject,
  warButtonRunConformance,
} from './button-adapters.js';
import {
  warButtonClientBoundary,
  warButtonHydrateIslands,
  warButtonIdFactory,
  warButtonIslandAttributes,
  warButtonRenderFallback,
  warButtonRenderHost,
  warButtonRenderProgressive,
  warButtonStream,
  warButtonUsesBrowserGlobals,
} from './button-ssr.js';

test('A12-F03..F06 activation is suppressed while disabled or loading', () => {
  const emit = vi.fn();
  expect(warButtonGuardedActivate({}, 1, emit)).toBe(true);
  expect(warButtonGuardedActivate({ disabled: true }, 2, emit)).toBe(false);
  expect(warButtonGuardedActivate({ loading: true }, 3, emit)).toBe(false);
  expect(emit).toHaveBeenCalledTimes(1);
  expect(warButtonCanActivate({})).toBe(true);
});

test('A12 adapters merge classes and detect icon-only slots', () => {
  expect(warButtonMergeClasses('war', ' a  b ', ['b', 'c'], false)).toBe(
    'war a b c',
  );
  expect(warButtonIsIconOnly({ start: true })).toBe(true);
  expect(warButtonIsIconOnly({ default: true, start: true })).toBe(false);
  expect(warButtonAdapterDescriptors.angular.usage).toBe('button[warButton]');
  expect(warButtonAdapterDescriptors.vue.slots).toContain('loading');
});

test('A12-F21 conformance runs every descriptor and the reference subject', () => {
  for (const descriptor of Object.values(warButtonAdapterDescriptors))
    expect(warButtonCheckAdapterDescriptor(descriptor)).toEqual([]);
  expect(
    warButtonCheckAdapterDescriptor({
      ...warButtonAdapterDescriptors.vue,
      slots: [],
    }),
  ).toEqual(['missing content slots']);
  const rows = warButtonRunConformance(warButtonReferenceSubject());
  expect(rows.every((row) => row.pass)).toBe(true);
  const broken = warButtonRunConformance({
    activate: () => 1,
    classes: () => 'war',
  });
  expect(broken.filter((row) => !row.pass)).toHaveLength(3);
});

test('A12-F11 markup is deterministic and escaped', () => {
  const props = { label: '<b>Hi</b>', variant: 'solid', disabled: true };
  expect(warButtonRenderHost(props)).toBe(warButtonRenderHost(props));
  expect(warButtonRenderHost(props)).toBe(
    '<war-button variant="solid" disabled>&lt;b&gt;Hi&lt;/b&gt;</war-button>',
  );
});

test('A12-F12 id sequences match across server and client', () => {
  const server = warButtonIdFactory('s');
  const client = warButtonIdFactory('s');
  expect([server(), server()]).toEqual([client(), client()]);
  expect(
    warButtonRenderHost({ label: 'a' }, warButtonIdFactory('x')),
  ).toContain('id="x-1"');
});

test('A12-F13 server modules avoid browser globals and client modules are marked', () => {
  expect(
    warButtonUsesBrowserGlobals('export const a = 1; // window.x'),
  ).toEqual([]);
  expect(
    warButtonUsesBrowserGlobals('const w = window.innerWidth; document.body'),
  ).toEqual(['document', 'window']);
  expect(warButtonClientBoundary('x')).toBe("'use client';\nx");
  expect(warButtonClientBoundary("'use client';\nx")).toBe("'use client';\nx");
});

test('A12-F14 stream yields placeholders first, then resolved replacements', async () => {
  const chunks = [];
  for await (const chunk of warButtonStream([
    Promise.resolve({ label: 'A' }),
    new Promise<{ label: string }>((resolve) =>
      setTimeout(() => resolve({ label: 'B' }), 5),
    ),
  ]))
    chunks.push(chunk);
  expect(chunks.map((chunk) => chunk.resolved)).toEqual([
    false,
    false,
    true,
    true,
  ]);
  expect(chunks[2]?.html).toContain('data-replace="war-button-1"');
  expect(chunks[3]?.html).toContain('>B</war-button>');
});

test('A12-F15 islands hydrate by strategy', () => {
  document.body.innerHTML = `<war-button ${warButtonIslandAttributes('load')} id="a"></war-button><war-button ${warButtonIslandAttributes('interaction')} id="b"></war-button>`;
  const hydrate = vi.fn();
  const controller = warButtonHydrateIslands(document.body, hydrate);
  expect(controller.hydrated.size).toBe(1);
  document
    .getElementById('b')
    ?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  expect(hydrate).toHaveBeenCalledTimes(2);
  controller.dispose();
  document.body.replaceChildren();
});

test('A12-F16 fallback renders native controls without JavaScript', () => {
  expect(warButtonRenderFallback({ label: 'Go', href: '/x' })).toBe(
    '<a href="/x">Go</a>',
  );
  expect(warButtonRenderFallback({ label: 'Go', loading: true })).toBe(
    '<button type="button" disabled aria-busy="true">Go</button>',
  );
  expect(
    warButtonRenderProgressive({ label: 'Go' }, warButtonIdFactory('p')),
  ).toContain('<noscript><button id="p-1-fallback"');
});
