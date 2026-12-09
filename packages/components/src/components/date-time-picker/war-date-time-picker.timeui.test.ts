import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

async function create(
  props: Partial<WarDateTimePicker> = {},
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  Object.assign(el, {
    timeZone: 'UTC',
    mode: 'time',
    valueType: 'iso',
    isoFormat: 'local',
    display: 'inline',
    label: 'Time',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const all = (el: WarDateTimePicker, s: string) => [
  ...(el.shadowRoot?.querySelectorAll<HTMLElement>(s) ?? []),
];
const one = (el: WarDateTimePicker, s: string) => all(el, s)[0]!;
const labels = (el: WarDateTimePicker, name: string) =>
  all(el, `[aria-label="${name}"] [role=option]`).map((b) =>
    b.textContent!.trim(),
  );

afterEach(() => {
  document.body.innerHTML = '';
});

describe('time panel options', () => {
  it('steps the hours column', async () => {
    const el = await create({ hourStep: 6, hourCycle: 'h23' });
    expect(labels(el, 'Hours')).toEqual(['00', '06', '12', '18']);
  });

  it('adds a milliseconds column with its own step', async () => {
    const el = await create({ showMilliseconds: true, millisecondStep: 250 });
    expect(labels(el, 'Milliseconds')).toEqual(['000', '250', '500', '750']);
    all(el, '[aria-label="Milliseconds"] [role=option]')[2]!.click();
    await el.updateComplete;
    expect(String(el.getValue())).toContain('.500');
  });

  it('lists time slots with durations', async () => {
    const el = await create({
      timeView: 'list',
      listInterval: 60,
      listStart: '08:00',
      listEnd: '10:00',
      durationFrom: '08:00',
    });
    const slots = all(el, '[data-slot]');
    expect(slots.map((s) => s.dataset.slot)).toEqual([
      '08:00',
      '09:00',
      '10:00',
    ]);
    expect(slots[2]!.textContent).toContain('2 h');
    slots[1]!.click();
    await el.updateComplete;
    expect(String(el.getValue())).toContain('09:00');
  });

  it('Now picks the current time snapped to the step', async () => {
    const el = await create({
      showNowButton: true,
      nowRounding: 'step',
      minuteStep: 5,
      now: () => Date.UTC(2024, 2, 15, 9, 7, 42),
    });
    one(el, '[part=now-button]').click();
    await el.updateComplete;
    expect(String(el.getValue())).toContain('09:05');
    el.stepRounding = 'ceil';
    await el.updateComplete;
    one(el, '[part=now-button]').click();
    await el.updateComplete;
    expect(String(el.getValue())).toContain('09:10');
  });

  it('puts the time panel before the calendar', async () => {
    const el = await create({
      mode: 'datetime',
      datetimeLayout: 'side-by-side',
      timePanelPosition: 'start',
    });
    const body = one(el, '.body');
    expect(body.firstElementChild?.getAttribute('part')).toBe('time');
  });
});

describe('chips', () => {
  const dates = ['2024-03-05', '2024-03-06', '2024-03-07'];
  it('shows, limits and removes chips', async () => {
    const el = await create({
      mode: 'date',
      selection: 'multiple',
      selectedDates: dates,
      showChips: true,
      chipLimit: 2,
    });
    expect(all(el, '[part=chip]')).toHaveLength(2);
    expect(one(el, '[part=chips-more]').textContent).toContain('+1 more');
    one(el, '[part=chip-remove]').click();
    await el.updateComplete;
    expect(el.getSelectedDates()).toEqual(['2024-03-06', '2024-03-07']);
  });

  it('respects minSelections when removing', async () => {
    const el = await create({
      mode: 'date',
      selection: 'multiple',
      selectedDates: ['2024-03-05'],
      minSelections: 1,
      showChips: true,
    });
    one(el, '[part=chip-remove]').click();
    await el.updateComplete;
    expect(el.getSelectedDates()).toEqual(['2024-03-05']);
  });
});
