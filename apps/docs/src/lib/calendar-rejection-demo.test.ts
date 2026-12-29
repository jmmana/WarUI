import { afterEach, describe, expect, it, vi } from 'vitest';
import f02 from '../examples/calendar/CALE-A15-F02.js';
import f04 from '../examples/calendar/CALE-A15-F04.js';
import f22 from '../examples/calendar/CALE-A15-F22.js';

afterEach(() => document.body.replaceChildren());

const draw = async (example: typeof f02): Promise<HTMLElement> => {
  const target = document.createElement('div');
  document.body.append(target);
  void example.render(target, {});
  await new Promise((done) => setTimeout(done, 50));
  return target;
};
const press = (target: HTMLElement, label: string): void => [...target.querySelectorAll('button')].find((b) => b.textContent === label)!.click();
const logged = (target: HTMLElement): string => target.querySelector('[aria-label="Event log"]')!.textContent;

/** Presses the button of the demo until the calendar refuses, at most `times`. */
async function pressUntilRefused(target: HTMLElement, label: string, times: number): Promise<void> {
  for (let step = 0; step < times && !logged(target).includes('eventchangerejected'); step++) {
    press(target, label);
    await new Promise((done) => setTimeout(done, 30));
  }
}

describe('calendar rejection examples', () => {
  it('CALE-A15-F02 refuses the overlap in Room A', async () => {
    const target = await draw(f02);
    await pressUntilRefused(target, 'Move X-ray earlier', 4);
    expect(logged(target)).toContain('eventchangerejected: overlap');
  });

  it('CALE-A15-F04 shows who holds the time', async () => {
    const target = await draw(f04);
    await pressUntilRefused(target, 'Move X-ray earlier', 4);
    expect(target.querySelector('.war-calendar__rejection')!.textContent).toMatch(/^Room A is already booked/);
  });

  it('CALE-A15-F22 refuses a third booking of a day until the rule is off', async () => {
    const target = await draw(f22);
    await pressUntilRefused(target, 'Move Follow-up a day earlier', 1);
    expect(logged(target)).toContain('eventchangerejected: max-per-day');
    target.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    await new Promise((done) => setTimeout(done, 30));
    press(target, 'Move Follow-up a day earlier');
    await vi.waitFor(() => expect(logged(target)).toContain('eventdrop: e'));
  });
});
