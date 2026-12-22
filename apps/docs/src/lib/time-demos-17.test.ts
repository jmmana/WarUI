import { afterEach, expect, test } from 'vitest';
import { timeDemos17 } from './time-demos-17.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos17)[0]!));

test('every example mounts and each button produces a log line', async () => {
  for (const id of Object.keys(timeDemos17)) {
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

test('F01 enforces step', async () => {
  const x = await open('TIME-A13-F01');
  await x.button('setValue 10:15');
  await x.button('setValue 10:07 (off step)');
  expect(x.log()).toContain('onChange 10:15');
  expect(x.log()).toContain('false');
});

test('F19 emits state to subscribers', async () => {
  const x = await open('TIME-A13-F19');
  await x.button('dispatch select 10:00');
  expect(x.log()).toContain('"value":"10:00"');
});

test('F21 lists the element as the only side-effect entry', async () => {
  const x = await open('TIME-A13-F21');
  await x.button('Entries with side effects');
  expect(x.log()).toContain('["./element"]');
});
