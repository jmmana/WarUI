import type { WarRating } from '@warlockcode/warui';

/** Adds a row of buttons next to the rating. */
export function actions(
  element: HTMLElement,
  entries: readonly (readonly [string, () => void | Promise<void>])[],
): void {
  const doc = element.ownerDocument;
  const bar = doc.createElement('div');
  for (const [text, run] of entries) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', () => void run());
    bar.append(button);
  }
  element.parentElement?.append(bar);
}

/** Creates a `<war-rating>` in the same document as `host`. */
export function newRating(
  host: HTMLElement,
  props: Partial<WarRating> = {},
): WarRating {
  const rating = host.ownerDocument.createElement('war-rating') as WarRating;
  Object.assign(rating, props);
  return rating;
}

/** The `data-war-*` attributes of a rating, one per line. */
export function hostAttributes(element: Element): string {
  return element
    .getAttributeNames()
    .filter((name) => name.startsWith('data-war-'))
    .map((name) => `${name}="${element.getAttribute(name)}"`)
    .join(' | ');
}

/** Runs named checks and renders `PASS`/`FAIL` lines. */
export async function runChecks(
  checks: readonly (readonly [string, () => boolean | Promise<boolean>])[],
): Promise<string> {
  const lines: string[] = [];
  for (const [name, check] of checks) {
    let pass = false;
    try {
      pass = await check();
    } catch {
      pass = false;
    }
    lines.push(`${pass ? 'PASS' : 'FAIL'} ${name}`);
  }
  return lines.join(' | ');
}
