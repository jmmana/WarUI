/** Modified, non-primary, download and other-target clicks stay native. */
export function isButtonRouteClick(
  event: MouseEvent,
  target: string | undefined,
  download: string | undefined,
): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    (!target || target === '_self') &&
    download === undefined
  );
}
