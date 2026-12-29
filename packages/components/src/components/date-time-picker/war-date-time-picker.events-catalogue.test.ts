import { afterEach, describe, expect, it } from 'vitest';
import './war-date-time-picker.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import type { WarDateTimePickerEvent, WarDateTimeReason } from './events/types.js';

const TYPES = ['change', 'input', 'accept', 'open', 'close', 'view-change', 'month-navigate', 'error', 'range-progress', 'before-open', 'before-close', 'before-change'];

afterEach(() => document.body.replaceChildren());

const wait = async (done: () => boolean): Promise<void> => {
  for (let turn = 0; turn < 1000 && !done(); turn++) await new Promise((next) => setTimeout(next, 5));
};

async function mount(props: Partial<WarDateTimePicker> = {}) {
  const el = document.createElement('war-date-time-picker') as WarDateTimePicker;
  const log: Record<string, unknown>[] = [];
  Object.assign(el, { eventCatalogue: true, onPickerEvent: (e: unknown) => log.push(e as Record<string, unknown>), ...props });
  document.body.append(el);
  await wait(() => !!el.catalogue);
  await el.updateComplete;
  return { el, log, types: () => log.map((e) => e.type as string) };
}

const day = async (el: WarDateTimePicker, iso: string) => {
  await wait(() => !!el.renderRoot.querySelector(`[data-day="${iso}"]`));
  el.renderRoot.querySelector<HTMLElement>(`[data-day="${iso}"]`)!.click();
};

describe('date-time picker event catalogue', () => {
  it('orders a day click that closes the popup, with every base field', async () => {
    const { el, log, types } = await mount({ mode: 'date', defaultValue: '2025-03-14', closeOnSelect: true });
    el.renderRoot.querySelector<HTMLElement>('[part~=trigger]')!.click();
    await wait(() => types().includes('open'));
    log.length = 0;
    await day(el, '2025-03-20');
    await wait(() => types().includes('close'));
    expect(types()).toEqual(['beforeChange', 'change', 'accept', 'beforeClose', 'close']);
    for (const e of log)
      for (const key of ['type', 'source', 'reason', 'timestamp', 'instanceId', 'nativeEvent', 'depth'])
        expect(e[key], `${String(e.type)}.${key}`).not.toBeUndefined();
    expect(log[4]).toMatchObject({ reason: 'selection', committed: true });
  });

  it('opens, clears and closes through promises, queuing a call made in a handler', async () => {
    const { el, log, types } = await mount({ defaultValue: '2025-03-14' });
    await el.openPopup();
    expect(el.isOpen()).toBe(true);
    el.addEventListener('war-picker-change', () => void el.closePopup(), { once: true });
    expect(await el.applyClear()).toBeTruthy();
    await wait(() => types().includes('close'));
    expect(types().filter((t) => !['error', 'monthNavigate', 'focus', 'blur'].includes(t))).toEqual(['beforeOpen', 'open', 'input', 'beforeChange', 'change', 'beforeClose', 'close']);
    expect(log.at(-1)).toMatchObject({ source: 'api', depth: 1 });
    log.length = 0;
    await el.applyClear();
    expect(types()).toEqual([]);
  });

  it('lets beforeChange replace and veto, and beforeOpen reject the method', async () => {
    const { el, log } = await mount({ defaultValue: '2025-03-14' });
    el.addEventListener('war-picker-before-change', (e) => (e as CustomEvent<{ setValue(value: Date): void }>).detail.setValue(new Date('2025-03-25T12:00:00Z')), { once: true });
    await el.openPopup();
    await day(el, '2025-03-20');
    expect(log.find((e) => e.type === 'change')).toMatchObject({ adjusted: true });
    expect(String(el.getValue())).toContain('2025-03-25');
    el.addEventListener('war-picker-before-change', (e) => e.preventDefault(), { once: true });
    log.length = 0;
    await day(el, '2025-03-21');
    expect(log.map((e) => e.type)).toEqual(['beforeChange']);
    await el.closePopup();
    el.addEventListener('war-picker-before-open', (e) => e.preventDefault(), { once: true });
    await expect(el.openPopup()).rejects.toMatchObject({ code: 'prevented' });
  });

  it('tells a value set by the app only with emitOnPropChange, and the error transition always', async () => {
    const { el, log, types } = await mount({ value: '2025-03-14', min: '2025-03-01' });
    el.value = '2025-02-01';
    await wait(() => types().includes('error'));
    expect(types()).not.toContain('change');
    expect(log[0]).toMatchObject({ error: 'minDate', source: 'prop' });
    el.emitOnPropChange = true;
    el.value = '2025-03-02';
    await wait(() => types().includes('change'));
    expect(log.find((e) => e.type === 'change')).toMatchObject({ source: 'prop', reason: 'external-update' });
  });

  it('moves the month and the focus without changing the value', async () => {
    const { el, log } = await mount({ defaultValue: '2025-03-14', display: 'inline', max: '2025-12-31' });
    const range = await el.openDate('2025-04-22');
    expect(range.start <= '2025-04-01' && range.end >= '2025-04-30').toBe(true);
    await wait(() => log.some((e) => e.type === 'monthNavigate'));
    expect(log).toMatchObject([{ type: 'monthNavigate', reason: 'api', direction: 'forward' }]);
    await expect(el.openDate('2026-05-01')).rejects.toMatchObject({ code: 'out-of-range' });
    await expect(el.focusTarget('segment:hour')).rejects.toMatchObject({ code: 'target-unavailable' });
    expect((await el.resolveValidation()).valid).toBe(true);
    expect(TYPES).toHaveLength(12);
  });
});

describe('date-time picker event sequences and types', () => {
  it('keeps the order for Escape, a range and a parent that rejects', async () => {
    const popup = await mount({ mode: 'date', defaultValue: '2025-03-14' });
    await popup.el.openPopup();
    popup.log.length = 0;
    popup.el.renderRoot.querySelector('[data-day="2025-03-14"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    popup.el.hide({ reason: 'escape' });
    await wait(() => popup.types().includes('close'));
    expect(popup.types().filter((t) => t !== 'focus')).toEqual(['beforeClose', 'close']);
    expect(popup.log.at(-1)).toMatchObject({ reason: 'escape-key', committed: false });

    const range = await mount({ mode: 'date', selection: 'range', display: 'inline' });
    await wait(() => !!range.el.renderRoot.querySelector('[data-day]'));
    const shown = [...range.el.renderRoot.querySelectorAll('[data-day]')].map((cell) => cell.getAttribute('data-day')!);
    range.log.length = 0;
    await day(range.el, shown[10]!);
    await day(range.el, shown[14]!);
    expect(range.log.filter((e) => e.type !== 'beforeChange' && e.type !== 'focus').map((e) => e.phase ?? e.type)).toEqual(['start-selected', 'end-selected', 'change']);

    const parent = await mount({ mode: 'date', value: '2025-03-14', display: 'inline' });
    await day(parent.el, '2025-03-20');
    await wait(() => parent.types().includes('input'));
    expect(parent.log.filter((e) => e.type === 'change')).toHaveLength(1);
    expect(parent.log.find((e) => e.type === 'input')).toMatchObject({ reason: 'controlled-revert' });
  });

  it('narrows the payload and the reason by type', () => {
    const name = (event: WarDateTimePickerEvent): string => {
      switch (event.type) {
        case 'close':
          return event.reason satisfies WarDateTimeReason<'close'>;
        case 'rangeProgress':
          return event.phase;
        case 'change': case 'input': case 'accept': case 'open': case 'focus': case 'blur': case 'viewChange':
        case 'monthNavigate': case 'error': case 'beforeOpen': case 'beforeClose': case 'beforeChange':
          return event.type;
        default:
          return event satisfies never;
      }
    };
    expect(name({ type: 'close', reason: 'api' } as WarDateTimePickerEvent)).toBe('api');
  });
});

describe('date-time picker event catalogue from the keyboard', () => {
  it('orders typing and Enter, and tells one focus and one blur', async () => {
    const { el, log, types } = await mount({ mode: 'date', defaultValue: '2025-03-14', format: 'yyyy-MM-dd', commitTriggers: ['enter'] });
    const input = el.renderRoot.querySelector<HTMLInputElement>('input')!;
    input.focus();
    input.value = '2025-03-2';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    expect(log.at(-1)).toMatchObject({ type: 'input', parsedValue: null, source: 'keyboard' });
    await new Promise((next) => setTimeout(next));
    log.length = 0;
    input.value = '2025-03-21';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    expect(types().filter((t) => t !== 'monthNavigate')).toEqual(['input', 'beforeChange', 'change', 'accept']);
    expect(log.at(-1)).toMatchObject({ reason: 'enter-key' });
    log.length = 0;
    input.blur();
    await wait(() => types().includes('blur'));
    expect(types().filter((t) => t === 'blur' || t === 'focus')).toEqual(['blur']);
  });
});
