import { renderFull } from '../lib/llms/render.js';
import { loadSite } from '../lib/llms/sources.js';

/** Every component in one file. */
export async function GET() {
  const { project, components } = await loadSite();
  return new Response(renderFull(project, components), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
