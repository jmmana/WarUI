import { examples } from '../lib/examples.js';
import { featureCode } from '../lib/feature-urls.js';
import { usesLayoutV2 } from '../lib/layout.js';
import { href, shippedGrid, specs } from '../lib/portal.js';

/** Cloudflare Pages `_redirects`: old id URLs answer 301 to the numbered URL (v2 components only). */
export function GET() {
  const pairs = new Map<string, string>();
  const add = (component: string, id: string) => {
    const code = usesLayoutV2(component)
      ? featureCode(component, id)
      : undefined;
    if (code)
      pairs.set(
        href(`/components/${component}/${id}/`),
        href(`/components/${component}/${code}/`),
      );
  };
  for (const example of examples) add(example.component, example.featureId);
  for (const spec of specs) if (!shippedGrid.has(spec.id)) add('grid', spec.id);
  const body =
    [...pairs].map(([from, to]) => `${from} ${to} 301`).join('\n') + '\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
}
