import type { WarAccordion } from './war-accordion.js';

/** Minimal router surface; adapters wrap React Router, Vue Router, Angular Router or SvelteKit. */
export interface WarAccordionRouterAdapter {
  /** Current query string, e.g. `?open=a,b&tab=2`. */
  getSearch(): string;
  navigate(search: string, mode: 'push' | 'replace'): void;
  /** Called on back/forward; returns the unsubscribe. */
  subscribe(listener: () => void): () => void;
}
export interface WarAccordionRouteOptions {
  routeParam?: string;
  navigateMode?: 'push' | 'replace';
  preserveOtherParams?: boolean;
  defaultValue?: string[];
}

/** Keeps `?open=a,b` and the open items in sync through the router API (never window.history). */
export function syncAccordionWithRoute(
  accordion: WarAccordion,
  router: WarAccordionRouterAdapter,
  options: WarAccordionRouteOptions = {},
): () => void {
  const param = options.routeParam ?? 'open';
  const mode = options.navigateMode ?? 'push';
  const preserve = options.preserveOtherParams ?? true;
  const known = () => accordion.getItems().map((item) => item.value);
  const read = (): string[] => {
    const raw = new URLSearchParams(router.getSearch()).get(param);
    if (raw === null) return options.defaultValue ?? [];
    const valid = raw.split(',').filter((id) => known().includes(id));
    return valid.length > 0 || raw === ''
      ? valid
      : (options.defaultValue ?? []);
  };
  const apply = () => {
    accordion.setState(read(), { silent: true });
  };
  apply();
  const onChange = () => {
    const params = new URLSearchParams(preserve ? router.getSearch() : '');
    const open = accordion.getExpanded();
    if (open.length > 0) params.set(param, open.join(','));
    else params.delete(param);
    const next = params.toString();
    router.navigate(next ? `?${next}` : '', mode);
  };
  accordion.addEventListener('war-expanded-change', onChange);
  const off = router.subscribe(apply);
  return () => {
    accordion.removeEventListener('war-expanded-change', onChange);
    off();
  };
}
