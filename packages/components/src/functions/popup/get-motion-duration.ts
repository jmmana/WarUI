/** The shared `--war-duration-normal` token in milliseconds, or the component's own default. */
export function getMotionDuration(element: Element, fallback: number): number {
  const style = element.ownerDocument?.defaultView?.getComputedStyle(element);
  const value = style?.getPropertyValue('--war-duration-normal').trim() ?? '';
  const amount = Number.parseFloat(value);
  if (!Number.isFinite(amount)) return fallback;
  return Math.max(0, value.endsWith('ms') ? amount : amount * 1000);
}
