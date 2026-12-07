import { componentBySlug, featurePath, href } from './portal.js';
import { usesLayoutV2 } from './layout.js';
import { featureNumber } from './numbering.js';

/** Display code used as the canonical URL segment on v2 pages, e.g. "WarGrid-001-0001". */
export function featureCode(component: string, id: string): string | undefined {
  const name = componentBySlug.get(component)?.name;
  return name ? featureNumber(id, name)?.code : undefined;
}

/** Canonical feature path: the numbered code on v2 components, the old id otherwise. */
export function featureHref(component: string, id: string): string {
  const code = usesLayoutV2(component) ? featureCode(component, id) : undefined;
  return code ? href(`/components/${component}/${code}/`) : featurePath(component, id);
}
