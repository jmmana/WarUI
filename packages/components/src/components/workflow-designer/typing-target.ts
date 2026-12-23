/** True when the keys of an event belong to a field, not to the flow. */
export function isTypingTarget(event: Event): boolean {
  const target = event.composedPath()[0] as HTMLElement;
  return (
    target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
  );
}
