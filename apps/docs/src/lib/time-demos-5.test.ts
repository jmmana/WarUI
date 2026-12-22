import { afterEach, expect, test } from 'vitest';
import { timeDemos5 } from './time-demos-5.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos5)[0]!));

test('every example in this set mounts the picker in time mode', async () => {
  for (const id of Object.keys(timeDemos5)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('TIME-A01-F13 swaps adapters and reports conformance', async () => {
  const x = await open('TIME-A01-F13');
  expect(x.note('Conformance')).toContain('round-trips instants: pass');
  await x.button('Use custom adapter');
  expect(typeof x.el.adapter).toBe('object');
  expect(x.note('Adapter')).toContain('custom');
  await x.button('Use built-in Date adapter');
  expect(x.el.adapter).toBe('native');
});

test('TIME-A01-F14 falls back with guidance when Temporal is missing', async () => {
  const x = await open('TIME-A01-F14');
  await x.button('Use ZonedDateTime');
  if ((globalThis as { Temporal?: unknown }).Temporal === undefined) {
    expect(x.note('Temporal')).toContain('not available');
    expect(x.el.adapter).toBe('native');
  } else expect(typeof x.el.adapter).toBe('object');
});

test('TIME-A01-F17 resolves a spring-forward gap per policy', async () => {
  const x = await open('TIME-A01-F17');
  await x.button('Type 02:30');
  expect(x.log()).toContain('dst-resolved');
  expect(x.log()).toContain('"formatted":"03:30"');
  await x.button('gapPolicy = reject');
  await x.button('Type 02:30');
  expect(x.log()).toContain('nonexistent-time');
});

test('TIME-A01-F18 resolves or prompts for a repeated hour', async () => {
  const x = await open('TIME-A01-F18');
  await x.button('Type 01:30');
  expect(x.log()).toContain('"action":"earlier"');
  await x.button('overlapPolicy = prompt');
  await x.button('Type 01:30');
  expect(x.log()).toContain('overlap-prompt');
  await x.button('Choose later');
  expect(x.log()).toContain('"action":"later"');
});
