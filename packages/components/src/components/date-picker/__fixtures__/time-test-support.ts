import { WarDatePicker } from '../war-date-picker.js';

/** An open time picker. */
export async function createPicker(
  props: Partial<WarDatePicker> = {},
): Promise<WarDatePicker> {
  const el = new WarDatePicker();
  Object.assign(el, {
    mode: 'time',
    hourCycle: 'h23',
    lang: 'en-US',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  await el.show();
  await el.updateComplete;
  return el;
}
/** Every match in the shadow root. */
export const getAll = (el: WarDatePicker, s: string) => [
  ...el.shadowRoot!.querySelectorAll<HTMLButtonElement>(s),
];
/** The choices of a column. */
export const getColumn = (el: WarDatePicker, label: string) =>
  getAll(el, `[aria-label^="${label}"] [role=option]`);
/** The texts of elements. */
export const getLabels = (bs: HTMLElement[]) =>
  bs.map((b) => b.textContent.trim());
/** The text input. */
export const getInput = (el: WarDatePicker) =>
  el.shadowRoot!.querySelector('input')!;
/** Clicks one choice of a column. */
export const handleChoose = async (
  el: WarDatePicker,
  label: string,
  text: string,
) => {
  getColumn(el, label)
    .find((b) => b.textContent.trim() === text)!
    .click();
  await el.updateComplete;
};
/** Types a text into the input. */
export const handleType = async (el: WarDatePicker, text: string) => {
  getInput(el).value = text;
  getInput(el).dispatchEvent(new Event('change'));
  await el.updateComplete;
};
/** Presses a key. */
export const handlePress = async (
  el: WarDatePicker,
  target: Element,
  key: string,
) => {
  // The test DOM, unlike browsers, does not focus a button with tabindex -1.
  for (const option of getAll(el, '[role=option]')) option.tabIndex = 0;
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  await el.updateComplete;
};
/** Collects events as they fire. */
export const getEvents = (el: WarDatePicker, ...names: string[]) => {
  const seen: [string, unknown][] = [];
  for (const name of names)
    el.addEventListener(`war-${name}`, (e) =>
      seen.push([name, (e as CustomEvent).detail]),
    );
  return seen;
};
