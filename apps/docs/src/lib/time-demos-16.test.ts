import { afterEach, expect, test } from 'vitest';
import { timeDemos16 } from './time-demos-16.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos16)[0]!));

test('every example mounts and each button produces a log line', async () => {
  for (const id of Object.keys(timeDemos16)) {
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

test('F06 lazy popup mounts once', async () => {
  const x = await open('TIME-A12-F06');
  await x.button('Open');
  await x.button('Close');
  await x.button('Open');
  expect(x.log().match(/popupMount/g)?.length).toBe(1);
});

test('F19 shares one overlay host', async () => {
  const x = await open('TIME-A12-F19');
  await x.button('336 instances (shared overlay)');
  expect(x.log()).toContain('listeners=3 overlayHosts=1');
});

test('F20 production stays silent', async () => {
  const x = await open('TIME-A12-F20');
  await x.button('Production build');
  expect(x.log()).toContain('prod: 0 warnings');
});
