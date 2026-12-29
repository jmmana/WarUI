import { afterEach, describe, expect, it, vi } from 'vitest';
import f01 from '../examples/calendar/CALE-A15-F01.js';
import f03 from '../examples/calendar/CALE-A15-F03.js';
import f05 from '../examples/calendar/CALE-A15-F05.js';
import f06 from '../examples/calendar/CALE-A15-F06.js';

afterEach(() => document.body.replaceChildren());

const draw = (example: typeof f01): HTMLElement => {
  const target = document.createElement('div');
  document.body.append(target);
  void example.render(target, {});
  return target;
};
const logged = (target: HTMLElement): string => target.querySelector('[aria-label="Event log"]')!.textContent;

describe('calendar conflict examples', () => {
  it.each([f01, f03])('$featureId detects the overlap of Room 2 and marks it', async (example) => {
    const target = draw(example);
    await vi.waitFor(() => expect(logged(target)).toContain('conflictsdetected: a+b'));
    expect(target.querySelectorAll('[data-conflict]').length).toBeGreaterThan(0);
  });

  it('CALE-A15-F01 lists the conflicts, moves focus to the event and clears with detection off', async () => {
    const target = draw(f01);
    const report = target.querySelector('[aria-label="Detected conflicts"]')!;
    await vi.waitFor(() => expect(report.textContent).toBe('Check-up and X-ray'));
    report.querySelector('button')!.click();
    expect((document.activeElement as HTMLElement).dataset['eventId']).toBe('a');
    target.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    await vi.waitFor(() => expect(report.textContent).toBe(''));
  });

  it('CALE-A15-F03 changes the style of the marks', async () => {
    const target = draw(f03);
    await vi.waitFor(() => expect(target.querySelector('.war-calendar__event--conflict-stripe')).not.toBeNull());
    const select = target.querySelector('select')!;
    select.value = 'badge';
    select.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(target.querySelector('.war-calendar__event--conflict-badge')).not.toBeNull());
  });

  it('CALE-A15-F05 allows the overlap until the capacity is lowered', async () => {
    const target = draw(f05);
    const lower = [...target.querySelectorAll('button')].find((b) => b.textContent === 'Capacity 1')!;
    await new Promise((done) => setTimeout(done, 50));
    expect(target.querySelector('[data-conflict]')).toBeNull();
    lower.click();
    await vi.waitFor(() => expect(logged(target)).toContain('capacityexceeded: r2 holds 3 of 1'));
  });

  it('CALE-A15-F06 counts the load of each event', async () => {
    const target = draw(f06);
    await vi.waitFor(() => expect(logged(target)).toContain('capacityexceeded: r2 holds 3 of 2'));
  });
});
