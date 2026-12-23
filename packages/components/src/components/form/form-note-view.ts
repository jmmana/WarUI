/** The line of each warning and info, beside its field and linked to it. */
import type { FormController } from './form-controller.js';
import type { FormFieldGroup } from './form-fields.js';
import { applyDescriptionRemoval, setDescription } from './form-hints.js';
import type { WarFormResult } from './form-rule-types.js';

const lines = new WeakMap<Element, HTMLElement>();
const drawn = new WeakMap<
  FormController,
  Map<FormFieldGroup['elements'], HTMLElement>
>();
let count = 0;

const PREFIXES = {
  error: 'formErrorNote',
  warning: 'formWarning',
  info: 'formInfo',
} as const;

function createLine(element: Element): HTMLElement {
  const line = element.ownerDocument.createElement('span');
  line.setAttribute('data-war-note', '');
  line.id = `war-form-note-${++count}`;
  (element.closest('label') ?? element).after(line);
  return line;
}

/** A warning or info as text, with its kind in words. */
function createNote(
  form: FormController,
  owner: Document,
  { severity, message }: WarFormResult,
): HTMLElement {
  const note = owner.createElement('span');
  note.setAttribute('data-war-severity', severity);
  note.style.display = 'block';
  note.textContent = form.text(PREFIXES[severity], { message });
  return note;
}

/** Draws the notes in force and takes off the others. */
export function renderNotes(
  form: FormController,
  notes: Readonly<Record<string, readonly WarFormResult[]>>,
): void {
  let map = drawn.get(form);
  if (!map)
    drawn.set(form, (map = new Map<FormFieldGroup['elements'], HTMLElement>()));
  const current = new Set<FormFieldGroup['elements']>();
  for (const group of form.groups) {
    const list = notes[group.path];
    if (!list?.length) continue;
    const first = group.elements[0]!;
    let line = lines.get(first);
    if (!line?.isConnected) lines.set(first, (line = createLine(first)));
    const made = list.map((note) =>
      createNote(form, first.ownerDocument, note),
    );
    // Writing the same again would be a change of the page, and scan it again.
    const isSame =
      line.childElementCount === made.length &&
      made.every((note, index) => note.isEqualNode(line.children[index]!));
    if (!isSame) line.replaceChildren(...made);
    for (const element of group.elements) setDescription(element, line.id);
    current.add(group.elements);
    map.set(group.elements, line);
  }
  for (const [elements, line] of map) {
    const stays = [...current].some((other) => other[0] === elements[0]);
    if (current.has(elements)) continue;
    map.delete(elements);
    if (stays) continue;
    for (const element of elements) applyDescriptionRemoval(element, line.id);
    line.remove();
    lines.delete(elements[0]!);
  }
}
