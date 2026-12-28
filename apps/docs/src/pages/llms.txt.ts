import { href } from '../lib/portal.js';
import {
  formatSize,
  renderComponent,
  renderFull,
  renderIndex,
} from '../lib/llms/render.js';
import { getAbsoluteUrl, loadSite } from '../lib/llms/sources.js';

const link = (title: string, path: string, description: string) => ({
  title,
  url: getAbsoluteUrl(href(path)),
  description,
});

/** The index of the Markdown of the site. */
export async function GET() {
  const { project, components } = await loadSite();
  const full = renderFull(project, components);
  return new Response(
    renderIndex(project, [
      {
        title: 'Start here',
        links: [
          link(
            'Getting started',
            '/guides/frameworks.md',
            'What is proven to work in React, Angular and Blazor.',
          ),
          link(
            'Full documentation',
            '/llms-full.txt',
            `Every component in one file, ${formatSize(full)}.`,
          ),
          link('Components', '/components.md', 'The list of components.'),
          link('WarGrid', '/components/grid.md', 'The data grid.'),
          link(
            'Design tokens',
            '/guides/tokens.md',
            'The CSS custom properties of the themes.',
          ),
          link(
            'Languages',
            '/guides/languages.md',
            'Built-in texts and how to add a language.',
          ),
          link(
            'Testing',
            '/guides/testing.md',
            'How to test a page that uses the components.',
          ),
          link(
            'React screens',
            '/guides/react-screens.md',
            'Whole screens built in React.',
          ),
          link(
            'Form server answers',
            '/guides/form-server.md',
            'What a server answers when war-form posts.',
          ),
          {
            title: 'Repository',
            url: project.repository,
            description: 'Source code and issues.',
          },
        ],
      },
      {
        title: 'Components and examples',
        links: components.map((component) =>
          link(
            component.name,
            `/components/${component.slug}.md`,
            `${component.features.length} features with a live example, ${formatSize(renderComponent(project, component))}.`,
          ),
        ),
      },
    ]),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
}
