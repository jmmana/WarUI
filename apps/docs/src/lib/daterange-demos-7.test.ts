import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

afterEach(() => {
  document.body.innerHTML = '';
});

const modules = import.meta.glob<{ default: Example }>(
  '../examples/date-range-picker/*.ts',
);
const open = async (id: string) => {
  const mod = await modules[`../examples/date-range-picker/${id}.ts`]!();
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  return el;
};
const click = async (el: WarDateTimePicker, ...days: string[]) => {
  for (const day of days) {
    el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${day}"]`)!.click();
    await el.updateComplete;
  }
};

test('reselectMode moves the nearest edge of a complete range', async () => {
  const el = await open('DATE-A01-F07');
  await click(el, '2024-03-22');
  expect(el.rangeValue).toEqual({ start: '2024-03-10', end: '2024-03-22' });
  el.reselectMode = 'restart';
  await click(el, '2024-03-05');
  expect(el.rangeValue).toEqual({ start: '2024-03-05', end: null });
});

test('activeEdgeAdvance stay keeps editing the same edge', async () => {
  const el = await open('DATE-A01-F10');
  el.setActiveEdge('end');
  await click(el, '2024-03-22');
  await click(el, '2024-03-24');
  expect(el.rangeValue).toEqual({ start: '2024-03-10', end: '2024-03-24' });
});

test('an end-only range can be committed', async () => {
  const el = await open('DATE-A01-F18');
  el.setActiveEdge('end');
  await click(el, '2024-03-20');
  expect(el.rangeValue).toEqual({ start: null, end: '2024-03-20' });
});

test('incompleteOnClose single-day completes a lone start', async () => {
  const el = await open('DATE-A01-F19');
  el.show();
  el.rangeValue = { start: '2024-03-12', end: null };
  el.hide();
  expect(el.rangeValue).toEqual({ start: '2024-03-12', end: '2024-03-12' });
});

test('the value can be reported as a tuple, exclusive and as Dates', async () => {
  const el = await open('DATE-A02-F02');
  await click(el, '2024-03-10', '2024-03-14');
  expect(el.getRangeOutput()).toEqual(['2024-03-10', '2024-03-14']);
  el.endBoundary = 'exclusive';
  expect(el.getRangeOutput()).toEqual(['2024-03-10', '2024-03-15']);
  el.rangeAdapter = 'date';
  const out = el.getRangeOutput() as unknown as Date[];
  expect(out[1]).toBeInstanceOf(Date);
  expect(el.setRangeOutput([out[0], out[1]])).toBe(true);
  expect(el.rangeValue).toEqual({ start: '2024-03-10', end: '2024-03-14' });
});

test('commit fires once per complete range and duplicates are suppressed', async () => {
  const el = await open('DATE-A02-F09');
  const seen: string[] = [];
  el.addEventListener('war-range-change', () => seen.push('change'));
  el.addEventListener('war-range-commit', () => seen.push('commit'));
  await click(el, '2024-03-10', '2024-03-14');
  expect(seen).toEqual(['change', 'change', 'commit']);
});

test('shift plus arrows extends a range from the anchor', async () => {
  const el = await open('DATE-A01-F12');
  const key = (k: string, shiftKey: boolean) =>
    el
      .shadowRoot!.querySelector('[data-cell][tabindex="0"]')!
      .dispatchEvent(
        new KeyboardEvent('keydown', {
          key: k,
          shiftKey,
          bubbles: true,
          composed: true,
        }),
      );
  key('ArrowRight', true);
  key('ArrowRight', true);
  expect(el.rangeValue?.start).toBe('2024-03-15');
  expect(el.rangeValue?.end).toBe('2024-03-17');
});

test('range progress is announced and the state is inspectable', async () => {
  const el = await open('DATE-A01-F23');
  const said: string[] = [];
  el.addEventListener('war-announce', (e) =>
    said.push((e as CustomEvent<{ message: string }>).detail.message),
  );
  await click(el, '2024-03-10');
  expect(el.getSelectionState().phase).toBe('start-pending');
  await click(el, '2024-03-12');
  expect(said.at(-1)).toContain('Range selected');
  expect(el.getSelectionState().phase).toBe('complete');
});
