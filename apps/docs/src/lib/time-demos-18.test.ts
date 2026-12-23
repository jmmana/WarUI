import { afterEach, expect, test } from 'vitest';
import { timeDemos18 } from './time-demos-18.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos18)[0]!));

test('every example mounts and each button produces a log line', async () => {
  for (const id of Object.keys(timeDemos18)) {
    const x = await open(id);
    expect(x.el.mode, id).toBe('time');
    const labels = [...x.target.querySelectorAll('war-button')].map(
      (b) => b.textContent ?? '',
    );
    expect(labels.length, id).toBeGreaterThan(0);
    for (const label of labels) await x.button(label);
    await new Promise((r) => setTimeout(r, 90));
    expect(x.log().length, id).toBeGreaterThan(0);
    x.target.remove();
  }
});

test('F05 freezes the clock', async () => {
  const x = await open('TIME-A14-F05');
  await x.button('Now (ceil 15)');
  expect(x.log()).toContain('10:15');
});

test('F08 tracks field state', async () => {
  const x = await open('TIME-A14-F08');
  await x.button('Set 08:00');
  expect(x.log()).toContain('"errors":["minTime"]');
  await x.button('Reset');
  expect(x.log()).toContain('"dirty":false');
});

test('F12 detects spring forward', async () => {
  const x = await open('TIME-A14-F12');
  await x.button('Spring forward 2024-03-10');
  expect(x.log()).toContain('"springForward":true');
});

test('F19 flags a runtime dependency', async () => {
  const x = await open('TIME-A14-F19');
  await x.button('Bad package');
  expect(x.log()).toContain('runtime dependencies present');
});
