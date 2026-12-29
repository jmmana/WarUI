import { afterEach, describe, expect, it, vi } from 'vitest';
import f14 from '../examples/calendar/CALE-A15-F14.js';
import f16 from '../examples/calendar/CALE-A15-F16.js';

afterEach(() => document.body.replaceChildren());

const draw = async (example: typeof f14): Promise<HTMLElement> => {
  const target = document.createElement('div');
  document.body.append(target);
  void example.render(target, {});
  await vi.waitFor(() => expect(target.querySelector('[data-event-id="wall"][aria-describedby]')).not.toBeNull(), { timeout: 5000 });
  return target;
};
const press = (target: HTMLElement): void => [...target.querySelectorAll('button')].find((b) => b.textContent === 'Move Drywall earlier')!.click();
const logged = (target: HTMLElement): string => target.querySelector('[aria-label="Event log"]')!.textContent;

/** Presses the button until the calendar refuses, at most five times. */
async function pressUntil(target: HTMLElement, text: string): Promise<void> {
  for (let step = 0; step < 5 && !logged(target).includes(text); step++) {
    press(target);
    await new Promise((done) => setTimeout(done, 40));
  }
}

describe('calendar dependency examples', () => {
  it('CALE-A15-F14 draws the chain and refuses Drywall too close to Electrical', async () => {
    const target = await draw(f14);
    expect(target.querySelectorAll('svg.war-calendar__dependency')).toHaveLength(3);
    await pressUntil(target, 'dependencyViolation');
    expect(logged(target)).toContain('dependencyViolation: broken wire-wall');
  });

  it('CALE-A15-F16 reports the validity of each keyboard step', async () => {
    const target = await draw(f16);
    await pressUntil(target, 'dragValidity: invalid');
    expect(logged(target)).toContain('dragValidity: valid');
    expect(logged(target)).toContain('dragValidity: invalid');
  });
});
