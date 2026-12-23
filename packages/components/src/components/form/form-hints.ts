/** A line under a field that is always there, and linked to it. */
import type { FormFieldGroup } from './form-fields.js';

interface Hint {
  line: HTMLElement;
  /** Read politely, a second after the last change. */
  live: HTMLElement;
  timer?: ReturnType<typeof setTimeout>;
}

const hints = new WeakMap<Element, Hint>();
let count = 0;

/** Adds one id to `aria-describedby`. */
export function setDescription(element: Element, id: string): void {
  const ids = element.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
  if (!ids.includes(id))
    element.setAttribute('aria-describedby', [...ids, id].join(' '));
}

/** Takes one id out of `aria-describedby`. */
export function applyDescriptionRemoval(element: Element, id: string): void {
  const ids = element.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
  const rest = ids.filter((other) => other !== id).join(' ');
  if (rest) element.setAttribute('aria-describedby', rest);
  else element.removeAttribute('aria-describedby');
}

/** A new line after the field; after its label when the label wraps it. */
function createHint(element: Element): Hint {
  const owner = element.ownerDocument;
  const line = owner.createElement('span');
  line.setAttribute('data-war-hint', '');
  line.id = `war-form-hint-${++count}`;
  const live = owner.createElement('span');
  live.setAttribute('role', 'status');
  live.setAttribute('data-war-hint-live', '');
  live.style.cssText =
    'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  (element.closest('label') ?? element).after(line, live);
  return { line, live };
}

/** Shows `description` and `count` under a field; both empty takes the line off. */
export function renderHint(
  group: FormFieldGroup,
  description: string,
  countText: string,
): void {
  const first = group.elements[0]!;
  let hint = hints.get(first);
  const text = [description, countText].filter(Boolean).join(' · ');
  if (!text) {
    if (!hint) return;
    clearTimeout(hint.timer);
    for (const element of group.elements)
      applyDescriptionRemoval(element, hint.line.id);
    hint.line.remove();
    hint.live.remove();
    hints.delete(first);
    return;
  }
  const isNew = !hint;
  if (!hint) hints.set(first, (hint = createHint(first)));
  for (const element of group.elements) setDescription(element, hint.line.id);
  if (hint.line.textContent === text) return;
  hint.line.textContent = text;
  if (isNew || !countText) return;
  clearTimeout(hint.timer);
  const { live } = hint;
  hint.timer = setTimeout(() => (live.textContent = countText), 1000);
}
