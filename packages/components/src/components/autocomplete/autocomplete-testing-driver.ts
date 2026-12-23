import type { AutoCompleteDriverTarget } from './autocomplete-testing.js';

/** Returns the shadow root of the driven element. */
export function getDriverRoot(el: AutoCompleteDriverTarget): ShadowRoot {
  return el.shadowRoot!;
}

/** Returns the input element of the driven component. */
export function getDriverInput(el: AutoCompleteDriverTarget): HTMLInputElement {
  return getDriverRoot(el).querySelector<HTMLInputElement>('[part=input]')!;
}

/** Returns the rendered option elements. */
export function getDriverOptions(el: AutoCompleteDriverTarget): HTMLElement[] {
  return [...getDriverRoot(el).querySelectorAll<HTMLElement>('[role=option]')];
}

/** Waits for the component to finish its pending updates. */
export async function applyDriverSettle(el: AutoCompleteDriverTarget): Promise<void> {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    await el.updateComplete;
  }
}

/** Polls until the check passes or the tries run out. */
export async function applyDriverWaitFor(
  el: AutoCompleteDriverTarget,
  check: () => boolean,
  label: string,
  tries = 200,
): Promise<void> {
  for (let i = 0; i < tries; i++) {
    if (check()) return;
    await applyDriverSettle(el);
    await new Promise((r) => setTimeout(r, 5));
  }
  throw new Error(`timed out waiting for ${label}`);
}

/** Dispatches a keydown on the input and settles. */
export async function applyDriverPress(
  el: AutoCompleteDriverTarget,
  key: string,
  init: KeyboardEventInit = {},
): Promise<void> {
  getDriverInput(el).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
  await applyDriverSettle(el);
}

/** Types text into the input and settles. */
export async function applyDriverType(
  el: AutoCompleteDriverTarget,
  text: string,
): Promise<void> {
  getDriverInput(el).value = text;
  getDriverInput(el).dispatchEvent(new Event('input', { bubbles: true }));
  await applyDriverSettle(el);
}

/** Clicks the option with the given label and settles. */
export async function applyDriverSelectOption(
  el: AutoCompleteDriverTarget,
  label: string,
): Promise<void> {
  const hit = getDriverOptions(el).find((o) => o.textContent.trim() === label);
  if (!hit) throw new Error(`no option ${label}`);
  hit.click();
  await applyDriverSettle(el);
}

/** Touch-taps the option with the given label and settles. */
export async function applyDriverTap(
  el: AutoCompleteDriverTarget,
  label: string,
): Promise<void> {
  const hit = getDriverOptions(el).find((o) => o.textContent.trim() === label);
  if (!hit) throw new Error(`no option ${label}`);
  hit.dispatchEvent(
    new PointerEvent('pointerdown', {
      bubbles: true,
      pointerType: 'touch',
    }),
  );
  hit.click();
  await applyDriverSettle(el);
}

/** Returns the text of the active descendant option. */
export function getDriverActiveOption(el: AutoCompleteDriverTarget): string | null {
  const id = getDriverInput(el).getAttribute('aria-activedescendant');
  return id
    ? (getDriverRoot(el).getElementById(id)?.textContent.trim() ?? null)
    : null;
}
