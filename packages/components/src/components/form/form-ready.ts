/** Waits for field elements that are not defined or not drawn yet. */
import { isUndefinedElement, type FormFieldGroup } from './form-fields.js';

/**
 * False while an element of the group is not defined or not rendered; `rescan`
 * runs when it is. `awaited` keeps one that never settles from looping.
 */
export function isFieldReady(
  group: FormFieldGroup,
  seen: WeakMap<Element, string>,
  awaited: WeakMap<Element, boolean>,
  rescan: () => void,
): boolean {
  let isReady = true;
  for (const element of group.elements) {
    if (seen.has(element)) continue;
    const isPending = isUndefinedElement(element);
    const isUnrendered =
      'hasUpdated' in element && element.hasUpdated === false;
    if (!isPending && !isUnrendered) continue;
    isReady = false;
    if (awaited.get(element) === isPending) continue;
    awaited.set(element, isPending);
    const wait = isPending
      ? customElements.whenDefined(element.localName)
      : element.updateComplete!;
    void wait.then(rescan);
  }
  return isReady;
}
