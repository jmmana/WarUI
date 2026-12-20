import type { AutoCompleteDriverTarget } from './autocomplete-testing.js';

/** Returns the shadow root of the driven element. */
export function driverRoot(el: AutoCompleteDriverTarget): ShadowRoot {
  return el.shadowRoot!;
}

/** Returns the input element of the driven component. */
export function driverInput(el: AutoCompleteDriverTarget): HTMLInputElement {
  return driverRoot(el).querySelector<HTMLInputElement>('[part=input]')!;
}

/** Returns the rendered option elements. */
export function driverOptions(el: AutoCompleteDriverTarget): HTMLElement[] {
  return [...driverRoot(el).querySelectorAll<HTMLElement>('[role=option]')];
}

/** Waits for the component to finish its pending updates. */
export async function driverSettle(el: AutoCompleteDriverTarget): Promise<void> {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    await el.updateComplete;
  }
}

/** Polls until the check passes or the tries run out. */
export async function driverWaitFor(
  el: AutoCompleteDriverTarget,
  check: () => boolean,
  label: string,
  tries = 200,
): Promise<void> {
  for (let i = 0; i < tries; i++) {
    if (check()) return;
    await driverSettle(el);
    await new Promise((r) => setTimeout(r, 5));
  }
  throw new Error(`timed out waiting for ${label}`);
}

/** Dispatches a keydown on the input and settles. */
export async function driverPress(
  el: AutoCompleteDriverTarget,
  key: string,
  init: KeyboardEventInit = {},
): Promise<void> {
  driverInput(el).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
  await driverSettle(el);
}

/** Types text into the input and settles. */
export async function driverType(
  el: AutoCompleteDriverTarget,
  text: string,
): Promise<void> {
  driverInput(el).value = text;
  driverInput(el).dispatchEvent(new Event('input', { bubbles: true }));
  await driverSettle(el);
}

/** Clicks the option with the given label and settles. */
export async function driverSelectOption(
  el: AutoCompleteDriverTarget,
  label: string,
): Promise<void> {
  const hit = driverOptions(el).find((o) => o.textContent.trim() === label);
  if (!hit) throw new Error(`no option ${label}`);
  hit.click();
  await driverSettle(el);
}

/** Touch-taps the option with the given label and settles. */
export async function driverTap(
  el: AutoCompleteDriverTarget,
  label: string,
): Promise<void> {
  const hit = driverOptions(el).find((o) => o.textContent.trim() === label);
  if (!hit) throw new Error(`no option ${label}`);
  hit.dispatchEvent(
    new PointerEvent('pointerdown', {
      bubbles: true,
      pointerType: 'touch',
    }),
  );
  hit.click();
  await driverSettle(el);
}

/** Returns the text of the active descendant option. */
export function driverActiveOption(el: AutoCompleteDriverTarget): string | null {
  const id = driverInput(el).getAttribute('aria-activedescendant');
  return id
    ? (driverRoot(el).getElementById(id)?.textContent.trim() ?? null)
    : null;
}
