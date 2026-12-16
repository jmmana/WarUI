/** True when the button route active holds. */
export function isButtonRouteActive(
  href: string | undefined,
  current: string | undefined,
  match: 'exact' | 'prefix',
): boolean {
  if (!href || current === undefined) return false;
  if (current === href) return true;
  return (
    match === 'prefix' && current.startsWith(`${href.replace(/\/$/u, '')}/`)
  );
}
