import { afterEach, describe, expect, test, vi } from 'vitest';
import './activity.js';

type Upd = HTMLElement & { activity: string; shimmer: boolean; motion: string; updateComplete: Promise<boolean> };
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});
async function make(props: Record<string, unknown> = {}) {
  const el = document.createElement('war-chat-activity') as unknown as Upd;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const lines = (el: Upd) => el.shadowRoot!.querySelectorAll('[part="line"]');

describe('war-chat-activity (CHAT-A02-F04)', () => {
  test('shows the text and fires a change event', async () => {
    const el = await make();
    const seen: unknown[] = [];
    el.addEventListener('war-chat-activity-change', (e) => seen.push((e as CustomEvent).detail));
    el.activity = 'Searching the web';
    await el.updateComplete;
    expect(lines(el)).toHaveLength(1);
    expect(lines(el)[0]!.textContent).toBe('Searching the web');
    expect(seen).toEqual([{ activity: 'Searching the web', previous: '' }]);
  });

  test('never stacks more than two lines and the latest wins', async () => {
    const el = await make({ activity: 'one' });
    for (const t of ['two', 'three', 'four']) {
      el.activity = t;
      await el.updateComplete;
      expect(lines(el).length).toBeLessThanOrEqual(2);
    }
    const shown = [...lines(el)].filter((l) => !l.hasAttribute('data-leaving'));
    expect(shown.map((l) => l.textContent)).toEqual(['four']);
  });

  test('the leaving line is removed after the animation', async () => {
    vi.useFakeTimers();
    const el = await make({ activity: 'one' });
    el.activity = 'two';
    await el.updateComplete;
    expect(lines(el)).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(250);
    await el.updateComplete;
    expect(lines(el)).toHaveLength(1);
  });

  test('an empty string clears the line; motion none has no leaving line', async () => {
    const el = await make({ activity: 'one', motion: 'none' });
    el.activity = 'two';
    await el.updateComplete;
    expect(lines(el)).toHaveLength(1);
    el.activity = '';
    await el.updateComplete;
    expect(lines(el)).toHaveLength(0);
  });

  test('announcements are throttled to one per two seconds', async () => {
    vi.useFakeTimers();
    const el = await make({ activity: 'first' });
    const say = () => el.shadowRoot!.querySelector('[role="status"]')!.textContent;
    expect(say()).toBe('first');
    el.activity = 'second';
    await el.updateComplete;
    expect(say()).toBe('first');
    await vi.advanceTimersByTimeAsync(2100);
    await el.updateComplete;
    expect(say()).toBe('second');
  });

  test('shimmer is a reflected CSS feature, no inline style', async () => {
    const el = await make({ activity: 'x' });
    expect(el.hasAttribute('shimmer')).toBe(true);
    expect(el.shadowRoot!.querySelector('[style]')).toBeNull();
  });
});
