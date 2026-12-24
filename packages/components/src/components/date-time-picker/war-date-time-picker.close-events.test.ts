import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';

/** Opens a picker and records every close announcement. */
async function open(variant: 'desktop' | 'mobile', props = {}) {
  const picker = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  const asked: string[] = [];
  const closed: string[] = [];
  const reason = (event: Event) =>
    (event as CustomEvent<{ reason: string }>).detail.reason;
  picker.addEventListener('war-before-close', (e) => asked.push(reason(e)));
  picker.addEventListener('war-close', (e) => closed.push(reason(e)));
  Object.assign(picker, {
    mode: 'date',
    timeZone: 'UTC',
    value: '2024-03-15',
    variant,
    commitMode: 'confirm',
    ...props,
  });
  const outside = document.createElement('button');
  document.body.append(picker, outside);
  await picker.updateComplete;
  picker.show();
  const panel = variant === 'mobile' ? 'sheet' : 'popup';
  const element = () =>
    picker.shadowRoot!.querySelector<HTMLElement>(`[part=${panel}]`)!;
  await vi.waitFor(() =>
    expect(element().querySelector('[data-cell]')).not.toBeNull(),
  );
  await picker.updateComplete;
  const click = (part: string) =>
    element().querySelector<HTMLElement>(`[part=${part}]`)!.click();
  return { picker, asked, closed, element, click, outside };
}

type Opened = Awaited<ReturnType<typeof open>>;

const ways: [string, string, (o: Opened) => void][] = [
  ['the accept button', 'accept', (o) => o.click('confirm')],
  ['the cancel button', 'cancel', (o) => o.click('cancel')],
  [
    'Escape',
    'escape',
    (o) =>
      o.element().dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      ),
  ],
  [
    'hide() for lost focus',
    'blur',
    (o) => o.picker.hide({ reason: 'blur' }),
  ],
  ['hide()', 'api', (o) => o.picker.hide()],
  ['the open property', 'api', (o) => (o.picker.open = false)],
];

const outsidePress = (o: Opened) =>
  o.outside.dispatchEvent(
    new PointerEvent('pointerdown', { bubbles: true, composed: true }),
  );

const settle = async (picker: WarDateTimePicker) => {
  await picker.updateComplete;
  await new Promise((resolve) => setTimeout(resolve));
  await picker.updateComplete;
};

afterEach(() => document.body.replaceChildren());

describe.each(['desktop', 'mobile'] as const)(
  'one close announcement on %s',
  (variant) => {
    const all = [...ways];
    if (variant === 'desktop')
      all.push(['a press outside', 'outside-pointer', outsidePress]);

    it.each(all)('%s', async (_name, reason, close) => {
      const o = await open(variant);
      close(o);
      await settle(o.picker);
      expect(o.asked).toEqual([reason]);
      expect(o.closed).toEqual([reason]);
      expect(o.picker.open).toBe(false);
    });

    it.each(all.filter(([name]) => name !== 'the open property'))(
      'cancelled %s stays open and asks once per try',
      async (_name, reason, close) => {
        const o = await open(variant);
        const keep = (event: Event) => event.preventDefault();
        o.picker.addEventListener('war-before-close', keep);
        close(o);
        await settle(o.picker);
        expect(o.asked).toEqual([reason]);
        expect(o.closed).toEqual([]);
        expect(o.picker.open).toBe(true);
        o.picker.removeEventListener('war-before-close', keep);
        close(o);
        await settle(o.picker);
        expect(o.asked).toEqual([reason, reason]);
        expect(o.closed).toEqual([reason]);
      },
    );

    it('asks again when the app closes it after an earlier hide()', async () => {
      const o = await open(variant);
      o.picker.hide();
      await settle(o.picker);
      o.picker.show();
      await settle(o.picker);
      o.picker.open = false;
      await settle(o.picker);
      expect(o.asked).toEqual(['api', 'api']);
    });
  },
);
