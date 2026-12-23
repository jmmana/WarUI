/**
 * Size or visibility rules by viewport width, such as "480:sm,320:hidden".
 * Roadmap IDs: none in source (responsive).
 */
import { parseResponsive } from '../icon-button-responsive-rules.js';

/** Applies the rules to the host; returns the function that stops watching. */
export function watch(
  host: HTMLElement,
  rules: string | undefined,
): () => void {
  const view = host.ownerDocument.defaultView;
  const parsed = parseResponsive(rules);
  if (!view?.matchMedia || !parsed.length) {
    host.removeAttribute('data-responsive-size');
    host.removeAttribute('data-responsive-hidden');
    return () => undefined;
  }
  const lists = parsed.map((r) => ({
    r,
    mq: view.matchMedia(`(max-width: ${r.max}px)`),
  }));
  const apply = (): void => {
    const hit = lists
      .filter((l) => l.mq.matches)
      .sort((a, b) => a.r.max - b.r.max)[0];
    host.toggleAttribute('data-responsive-hidden', hit?.r.value === 'hidden');
    if (hit && hit.r.value !== 'hidden')
      host.setAttribute('data-responsive-size', hit.r.value);
    else host.removeAttribute('data-responsive-size');
  };
  for (const l of lists) l.mq.addEventListener('change', apply);
  apply();
  return () => {
    for (const l of lists) l.mq.removeEventListener('change', apply);
  };
}
