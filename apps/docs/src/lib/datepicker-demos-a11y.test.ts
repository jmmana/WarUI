import { afterEach, expect, test, vi } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

HTMLElement.prototype.attachInternals = function () {
  return {
    setFormValue: () => undefined,
    setValidity: () => undefined,
    validity: { valid: true },
    willValidate: true,
    validationMessage: '',
    checkValidity: () => true,
    reportValidity: () => true,
  } as unknown as ElementInternals;
};

afterEach(() => {
  document.body.innerHTML = '';
});

async function open(id: string) {
  const mod = (await import(`../examples/date-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  return { el, target };
}

const press = (target: Element, name: string) =>
  [...target.querySelectorAll<HTMLElement>('war-button')]
    .find((b) => b.textContent.trim() === name)!
    .click();

test('DATE-A16-F25: rewrite, suppress and the external announcer are shown in the example', async () => {
  const { el, target } = await open('DATE-A16-F25');
  const region = () =>
    el.shadowRoot!.querySelector('[part=live]')?.textContent.trim();
  const say = async (expected: string | undefined) => {
    press(target, 'sendAnnouncement()');
    await vi.waitFor(() => expect(region()).toBe(expected));
  };
  await say('Five nights selected');
  press(target, 'rewrite');
  await say('Calendar: Five nights selected');
  press(target, 'suppress');
  await say('');
  press(target, 'passthrough');
  press(target, 'external announcer');
  await say(undefined);
  await vi.waitFor(() =>
    expect(target.textContent).toContain('app announcer: Five nights selected'),
  );
});

test('DATE-A16-F01, F02, F05: the examples log what a screen reader gets', async () => {
  const names = await open('DATE-A16-F01');
  press(names.target, 'aria-label');
  press(names.target, 'required');
  await names.el.updateComplete;
  press(names.target, 'read it');
  expect(names.target.textContent).toContain(
    'name: Outbound flight date | description: Past dates are not allowed, DD/MM/YYYY | required: true',
  );
  const trigger = await open('DATE-A16-F02');
  press(trigger.target, 'custom name');
  await trigger.el.updateComplete;
  press(trigger.target, 'read it');
  expect(trigger.target.textContent).toMatch(
    /Pick a travel day, .*2024.*haspopup dialog \| expanded false/,
  );
  const days = await open('DATE-A16-F05');
  press(days.target, 'holiday formatter');
  press(days.target, 'es-ES');
  await days.el.updateComplete;
  const day = days.el.shadowRoot!.querySelector('[data-day="2024-06-21"]')!;
  await vi.waitFor(() =>
    expect(day.getAttribute('aria-label')).toBe(
      'viernes, 21 de junio de 2024, public holiday',
    ),
  );
});

test('DATE-A16-F12, F19: the examples log the announcements', async () => {
  const months = await open('DATE-A16-F12');
  press(months.target, 'debounce 300 ms');
  await months.el.updateComplete;
  months.el.shadowRoot!.querySelector<HTMLElement>('[part=next]')!.click();
  await vi.waitFor(() =>
    expect(months.target.textContent).toContain('navigation: April 2024'),
  );
  const header = await open('DATE-A16-F19');
  press(header.target, 'read names');
  expect(header.target.textContent).toContain('Next month, April 2024');
});

test('DATE-A16-F03: the example reads the dialog name', async () => {
  const dialog = await open('DATE-A16-F03');
  press(dialog.target, 'Open and read it');
  await vi.waitFor(
    () =>
      expect(dialog.target.textContent).toMatch(
        /dialog name: Departure date \w+ \d{4} \| aria-modal true/,
      ),
    { timeout: 3000 },
  );
});

test('DATE-A16-F06, F07: the examples show the tab stop and the states', async () => {
  const keys = await open('DATE-A16-F06');
  press(keys.target, 'show tab stops');
  expect(keys.target.textContent).toContain('tabindex="0": 2024-03-15');

  const states = await open('DATE-A16-F07');
  press(states.target, 'read attributes');
  expect(states.target.textContent).toContain(
    '2024-03-21: aria-selected false, aria-current date',
  );
});

test('DATE-A16-F11, F13, F15: the focus and error examples work', async () => {
  const back = await open('DATE-A16-F11');
  press(back.target, 'Open from this button');
  await vi.waitFor(() => expect(back.target.textContent).toContain('opened'));

  const errors = await open('DATE-A16-F13');
  press(errors.target, 'read attributes');
  expect(errors.target.textContent).toContain('aria-invalid');

  const ring = await open('DATE-A16-F15');
  press(ring.target, 'check contrast');
  await vi.waitFor(() =>
    expect(ring.target.textContent).toContain('needs 3:1'),
  );
});

test('DATE-A16-F14, F23, F24: the range, typing and language examples render', async () => {
  const range = await open('DATE-A16-F14');
  range.el
    .shadowRoot!.querySelector<HTMLElement>('[data-day="2024-03-10"]')!
    .click();
  await vi.waitFor(() =>
    expect(range.target.textContent).toContain('choose an end date'),
  );

  const typed = await open('DATE-A16-F23');
  expect(typed.el.shadowRoot!.querySelector('input')).toBeTruthy();

  const spanish = await open('DATE-A16-F24');
  expect(
    spanish.el
      .shadowRoot!.querySelector('[part=previous]')!
      .getAttribute('aria-label'),
  ).toContain('Anterior');
});

test('DATE-A16: every screen reader example renders with its controls', async () => {
  for (let n = 1; n <= 27; n++) {
    const id = `DATE-A16-F${String(n).padStart(2, '0')}`;
    const { el } = await open(id);
    expect(el.shadowRoot!.querySelector('input, [data-cell]'), id).toBeTruthy();
    document.body.innerHTML = '';
  }
});
