import { getPublished } from '../../lib/llms/published.js';
import { renderComponent } from '../../lib/llms/render.js';
import {
  getComponent,
  getComponentSlugs,
  getProject,
} from '../../lib/llms/sources.js';

export const getStaticPaths = () =>
  getComponentSlugs().map((component) => ({ params: { component } }));

/** The Markdown of one component page. */
export async function GET({ params }: { params: { component: string } }) {
  const published = await getPublished();
  return new Response(
    renderComponent(
      getProject(published),
      getComponent(params.component, published),
    ),
    { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } },
  );
}
