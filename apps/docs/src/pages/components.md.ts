import { href } from '../lib/portal.js';
import { componentNameFor } from '../lib/feature-urls.js';
import { getAbsoluteUrl, getComponentSlugs } from '../lib/llms/sources.js';

/** The Markdown of the component index. */
export function GET() {
  const lines = getComponentSlugs().map(
    (slug) =>
      `- [${componentNameFor(slug) ?? slug}](${getAbsoluteUrl(href(`/components/${slug}.md`))})`,
  );
  return new Response(`# Components\n\n${lines.join('\n')}\n`, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
