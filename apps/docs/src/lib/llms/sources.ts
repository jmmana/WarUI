/** Collects the data of the llms files from what the pages are built from. */
import { readScript } from '../source-files.js';
import readme from '../../../../../README.md?raw';
import angular from '../../../../../packages/angular/package.json';
import components from '../../../../../packages/components/package.json';
import core from '../../../../../packages/core/package.json';
import react from '../../../../../packages/react/package.json';
import themes from '../../../../../packages/themes/package.json';
import vue from '../../../../../packages/vue/package.json';
import blazor from '../../../../../dotnet/src/WarUI.Blazor/WarUI.Blazor.csproj?raw';
import { apiRows } from '../api.js';
import { componentNameFor, featureHref } from '../feature-urls.js';
import { LAYOUT } from '../layout.js';
import { examplesByComponent, type Entry } from '../portal.js';
import { getPublished, type Published } from './published.js';
import type { LlmsComponent, LlmsProject } from './render.js';

/** The full address of a path that already holds the base of the site. */
export const getAbsoluteUrl = (path: string): string =>
  new URL(path, import.meta.env.SITE ?? LAYOUT.canonicalOrigin).href;

const getReadmeSection = (title: string): string =>
  readme.split(`\n## ${title}\n`)[1]?.split('\n## ')[0] ?? '';

export function getProject(published: Published | null): LlmsProject {
  const headline = /^### (.+)$/m.exec(readme)?.[1] ?? '';
  const summary = /^\*\*(.+)\*\*$/m.exec(readme)?.[1] ?? '';
  const nuget = /<PackageId>(.+)<\/PackageId>/.exec(blazor)?.[1] ?? '';
  return {
    name: 'WarUI',
    positioning: `${headline} ${summary}`.trim(),
    license: components.license,
    repository: 'https://github.com/jmmana/warui',
    packages: [
      ...[components, core, react, vue, angular, themes].map((p) => p.name),
      nuget,
    ],
    install: getReadmeSection('Install'),
    publishedVersion: published?.version ?? null,
  };
}

/** Only features with a live example. */
const getLive = (list: readonly Entry[]): readonly Entry[] =>
  list.filter((entry) => entry.status !== 'planned');

export const getComponentSlugs = (): string[] =>
  [...examplesByComponent]
    .filter(([slug, list]) => slug !== 'fixture' && getLive(list).length > 0)
    .map(([slug]) => slug)
    .sort();

export function getComponent(
  slug: string,
  published: Published | null,
): LlmsComponent {
  const list = getLive(examplesByComponent.get(slug) ?? []);
  const elements = [...new Set(list.flatMap((entry) => entry.element ?? []))];
  return {
    slug,
    name: componentNameFor(slug) ?? slug,
    features: list.map((entry) => ({
      id: entry.featureId,
      title: entry.title,
      description: entry.description,
      expected: entry.expectedBehavior,
      url: getAbsoluteUrl(featureHref(slug, entry.featureId)),
      isPartial: Boolean(entry.openCriteria?.length),
      ...(published && {
        isPublished: published.featureIds.has(entry.featureId),
      }),
    })),
    api: elements
      .sort()
      .map((element) => ({ element, rows: apiRows(element) }))
      .filter(({ rows }) => rows.length > 0),
    example: readScript(list[0]?.sources.html ?? ''),
  };
}

/** Everything the three kinds of file share. */
export async function loadSite() {
  const published = await getPublished();
  return {
    project: getProject(published),
    components: getComponentSlugs().map((slug) =>
      getComponent(slug, published),
    ),
  };
}
