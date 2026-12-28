/** Attributes, styles and `on...` handlers to spread on one element. */
export type DashboardProps = Record<string, unknown>;

/** Both sets of props: handlers run one after the other (the page's first), styles merge, the page's other values win. */
export function getMergedProps(
  own: DashboardProps,
  user: DashboardProps,
): DashboardProps {
  const merged: DashboardProps = { ...own, ...user };
  for (const [key, value] of Object.entries(own)) {
    const theirs = user[key];
    if (key.startsWith('on') && typeof theirs === 'function')
      merged[key] = (event: Event) => {
        (theirs as (e: Event) => void)(event);
        (value as (e: Event) => void)(event);
      };
    else if (key === 'style' && theirs)
      merged[key] = { ...(value as object), ...(theirs) };
  }
  return merged;
}
