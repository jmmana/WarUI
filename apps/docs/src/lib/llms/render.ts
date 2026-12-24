/** Writes the Markdown of the llms files. Plain data in, text out. */

export interface LlmsFeature {
  id: string;
  title: string;
  description: string;
  expected: string;
  url: string;
  /** Only part of the feature is met. */
  isPartial: boolean;
  /** Undefined when the published version was not checked. */
  isPublished?: boolean;
}

export interface LlmsComponent {
  slug: string;
  name: string;
  features: readonly LlmsFeature[];
  api: readonly { element: string; rows: readonly LlmsApiRow[] }[];
  example: string;
}

export interface LlmsApiRow {
  kind: string;
  name: string;
  type?: string | undefined;
  description?: string | undefined;
}

export interface LlmsProject {
  name: string;
  positioning: string;
  license: string;
  repository: string;
  packages: readonly string[];
  /** The install table of the README. */
  install: string;
  publishedVersion: string | null;
}

const flatten = (text: string): string => text.replace(/\s+/g, ' ').trim();

const renderStatus = (project: LlmsProject): string =>
  project.publishedVersion
    ? `Compared with the published version ${project.publishedVersion} on npm. Features marked "develop only" are not in it.`
    : 'The published version was not checked in this build.';

/** The facts an agent gets wrong most often. */
export function renderFacts(project: LlmsProject): string {
  return [
    `# ${project.name}`,
    '',
    `> ${project.positioning}`,
    '',
    `- Packages: ${project.packages.map((name) => `\`${name}\``).join(', ')}`,
    `- License: ${project.license}`,
    '- The `develop` branch is ahead of the published packages: check that a feature is published before you use it.',
    `- ${renderStatus(project)}`,
    '',
    '## Install',
    '',
    project.install.trim(),
  ].join('\n');
}

function renderFeature(feature: LlmsFeature): string {
  const marks = [
    feature.isPublished === false ? 'develop only' : '',
    feature.isPartial ? 'partly met' : '',
  ].filter(Boolean);
  const note = marks.length ? ` (${marks.join(', ')})` : '';
  return [
    `### [${flatten(feature.title)}](${feature.url})${note}`,
    '',
    `${feature.id}. ${flatten(feature.description)}`,
    `Expected behaviour: ${flatten(feature.expected)}`,
  ].join('\n');
}

function renderApi(component: LlmsComponent): string[] {
  return component.api.flatMap(({ element, rows }) => [
    '',
    `## API of \`<${element}>\``,
    '',
    ...rows.map((row) => {
      const type = row.type ? ` \`${flatten(row.type)}\`` : '';
      const text = row.description ? `: ${flatten(row.description)}` : '';
      return `- ${row.kind} \`${row.name}\`${type}${text}`;
    }),
  ]);
}

function renderExample(component: LlmsComponent): string[] {
  if (!component.example) return [];
  const fence = component.example.includes('```') ? '````' : '```';
  return ['', '## Example', '', `${fence}html`, component.example, fence];
}

/** One component: its API, one example and every feature with a live page. */
export function renderComponent(
  project: LlmsProject,
  component: LlmsComponent,
): string {
  return [
    `# ${component.name}`,
    '',
    `Part of ${project.name}. ${renderStatus(project)} Each feature links to its live page, which needs JavaScript; the text here does not.`,
    ...renderApi(component),
    ...renderExample(component),
    '',
    '## Features',
    '',
    component.features.map(renderFeature).join('\n\n'),
    '',
  ].join('\n');
}

export interface LlmsLink {
  title: string;
  url: string;
  description: string;
}

const renderLinks = (links: readonly LlmsLink[]): string =>
  links
    .map((link) => `- [${link.title}](${link.url}): ${link.description}`)
    .join('\n');

/** The index: the facts and one described link per page. */
export function renderIndex(
  project: LlmsProject,
  sections: readonly { title: string; links: readonly LlmsLink[] }[],
): string {
  return [
    renderFacts(project),
    ...sections.map(
      (section) => `\n## ${section.title}\n\n${renderLinks(section.links)}`,
    ),
    '',
  ].join('\n');
}

/** Every component in one file; headings move one level down. */
export function renderFull(
  project: LlmsProject,
  components: readonly LlmsComponent[],
): string {
  const bodies = components.map((component) =>
    renderComponent(project, component).replace(
      /^(#+) (?=\S)/gm,
      (match) => `#${match}`,
    ),
  );
  return [renderFacts(project), '', ...bodies].join('\n');
}

/** A size a reader can compare, such as "12 KB". */
export function formatSize(text: string): string {
  const bytes = new TextEncoder().encode(text).length;
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
