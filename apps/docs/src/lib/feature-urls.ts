import { componentBySlug, featurePath, href } from './portal.js';
import { componentNameForSlug } from './progress.js';
import { usesLayoutV2 } from './layout.js';
import { featureNumber } from './numbering.js';

/** Component name for a page slug: catalog entry first, then the examples folder mapping. */
export const componentNameFor = (slug: string): string | undefined =>
  componentBySlug.get(slug)?.name ?? componentNameForSlug(slug);

/** Display code used as the canonical URL segment on v2 pages, e.g. "WarGrid-001-0001". */
export function featureCode(component: string, id: string): string | undefined {
  const name = componentNameFor(component);
  return name ? featureNumber(id, name)?.code : undefined;
}

/** Canonical feature path: the numbered code on v2 components, the old id otherwise. */
export function featureHref(component: string, id: string): string {
  const code = usesLayoutV2(component) ? featureCode(component, id) : undefined;
  return code
    ? href(`/components/${component}/${code}/`)
    : featurePath(component, id);
}
