/**
 * The parts of the dashboard. Each is a shadow part, a `data-part` value and a
 * `war-dash__<name>` class. Renaming a stable one is a breaking change.
 */
export const dashboardParts: Readonly<
  Record<string, 'stable' | 'experimental'>
> = {
  base: 'stable',
  grid: 'stable',
  tile: 'stable',
  header: 'stable',
  title: 'stable',
  subtitle: 'stable',
  icon: 'stable',
  lock: 'stable',
  grip: 'stable',
  action: 'stable',
  overflow: 'experimental',
  body: 'stable',
  handle: 'stable',
  placeholder: 'stable',
  guides: 'experimental',
  'hidden-menu': 'experimental',
};
