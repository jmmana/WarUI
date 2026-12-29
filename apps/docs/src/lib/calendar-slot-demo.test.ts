import { afterEach, describe, expect, it, vi } from 'vitest';
import f17 from '../examples/calendar/CALE-A15-F17.js';
import f19 from '../examples/calendar/CALE-A15-F19.js';
import f20 from '../examples/calendar/CALE-A15-F20.js';

// This jsdom has no `new Option`, which the shared select control uses.
function createOption(text: string, value: string, isDefault: boolean, isSelected: boolean): HTMLOptionElement {
  const option = Object.assign(document.createElement('option'), { text, value, defaultSelected: isDefault });
  option.selected = isSelected;
  return option;
}
vi.stubGlobal('Option', createOption);

afterEach(() => document.body.replaceChildren());

const draw = (example: typeof f17): HTMLElement => {
  const target = document.createElement('div');
  document.body.append(target);
  void example.render(target, {});
  return target;
};
const press = (target: HTMLElement, label: string): void => [...target.querySelectorAll('button')].find((b) => b.textContent === label)!.click();
const wait = (): Promise<unknown> => new Promise((done) => setTimeout(done, 80));

describe('calendar slot examples', () => {
  it('CALE-A15-F17 shows strips for four people without titles', async () => {
    const target = draw(f17);
    await vi.waitFor(() => expect(target.querySelectorAll('.war-calendar__freebusy-resource')).toHaveLength(4), { timeout: 5000 });
    expect(target.textContent).not.toContain('Salary review');
  });

  it('CALE-A15-F19 lists the free slots and shows them', async () => {
    const target = draw(f19);
    await wait();
    press(target, 'Run query');
    await vi.waitFor(() => expect(target.querySelectorAll('[aria-label="Free slots"] button').length).toBeGreaterThan(0), { timeout: 5000 });
    target.querySelector<HTMLButtonElement>('[aria-label="Free slots"] button')!.click();
    await vi.waitFor(() => expect(target.querySelector('.war-calendar__slot-note')).not.toBeNull());
  });

  it('CALE-A15-F20 offers three times and moves to one', async () => {
    const target = draw(f20);
    await wait();
    const buttons = (): HTMLButtonElement[] => [...target.querySelectorAll<HTMLButtonElement>('.war-calendar__rejection button')];
    for (let step = 0; step < 8 && !buttons().length; step++) {
      press(target, 'Move X-ray earlier');
      await wait();
    }
    expect(buttons()).toHaveLength(3);
    buttons()[0]!.click();
    await vi.waitFor(() => expect(target.querySelector('[aria-label="Event log"]')!.textContent).toContain('suggestionAccepted: b'));
  });
});
