import { examples } from '../lib/examples.js';
import { featureHref, componentNameFor } from '../lib/feature-urls.js';
import { featureStatus, specs } from '../lib/portal.js';
import { featureNumber } from '../lib/numbering.js';

/**
 * Build-time search index for every component and feature (A02-F03), loaded on demand by the header combobox.
 * Rows: [component slug, component name, feature id, title, status, path, code]. Number forms are derived from `code`..
 */
export function GET() {
  const rows: string[][] = [];
  const push = (
    component: string,
    id: string,
    title: string,
    status: string,
  ) => {
    const name = componentNameFor(component) ?? component;
    rows.push([
      component,
      name,
      id,
      title,
      status,
      featureHref(component, id),
      featureNumber(id, name)?.code ?? '',
    ]);
  };
  const specIds = new Set(specs.map((spec) => spec.id));
  for (const spec of specs)
    push('grid', spec.id, spec.title, featureStatus(spec.id));
  for (const example of examples) {
    if (example.component === 'grid' && specIds.has(example.featureId))
      continue;
    push(example.component, example.featureId, example.title, 'shipped');
  }
  return new Response(JSON.stringify(rows), {
    headers: { 'Content-Type': 'application/json' },
  });
}
