/** Replaces highlight elements by their text and merges the split nodes. */
function handleUnwrap(markElements: readonly HTMLElement[]): void {
  for (const mark of markElements) {
    const parent = mark.parentNode;
    if (!parent) continue;
    mark.replaceWith(...mark.childNodes);
    parent.normalize();
  }
}

export { handleUnwrap as unwrap };
