import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  getBrokenLinks,
  getLinks,
} from '../../../scripts/check-llms-links.mjs';
import { getPageMarkdown } from '../../../scripts/write-guide-markdown.mjs';
import { loadPublished, type LookupTools } from './published.js';
import {
  renderComponent,
  renderFull,
  type LlmsComponent,
  type LlmsProject,
} from './render.js';
import { getComponent, getComponentSlugs, getProject } from './sources.js';

// One component is enough, and loading every example needs the built packages.
vi.mock('../examples.js', () => ({
  examples: Object.values(
    import.meta.glob<{ default: object }>('../../examples/button/*.ts', {
      eager: true,
    }),
  ).map(({ default: example }) => ({ ...example, component: 'button' })),
}));

const tools = (over: Partial<LookupTools> = {}): LookupTools => ({
  env: {},
  getLatestVersion: async () => '1.0.0',
  runGit: async (args) =>
    args.includes('ls-tree')
      ? 'apps/docs/src/examples/grid/GRID-A01-F01.ts\n'
      : '/repo\n',
  ...over,
});

const project: LlmsProject = {
  name: 'WarUI',
  positioning: 'Components.',
  license: 'Apache-2.0',
  repository: 'https://example.test/repo',
  packages: ['@warlockcode/warui'],
  install: '',
  publishedVersion: '1.0.0',
};
const component: LlmsComponent = {
  slug: 'button',
  name: 'WarButton',
  api: [{ element: 'war-button', rows: [{ kind: 'Property', name: 'label' }] }],
  example: '<war-button></war-button>',
  features: [
    {
      id: 'BUTT-A01-F01',
      title: 'Text',
      description: 'A\nbutton.',
      expected: 'It shows.',
      url: 'https://example.test/components/button/x/',
      isPartial: false,
      isPublished: false,
    },
  ],
};

describe('published version', () => {
  it('lists the features of the release tag', async () => {
    const published = await loadPublished(tools());
    expect(published?.version).toBe('1.0.0');
    expect([...published!.featureIds]).toEqual(['GRID-A01-F01']);
  });

  it('asks nothing when turned off', async () => {
    const getLatestVersion = vi.fn();
    const off = tools({
      env: { WARUI_DOCS_PUBLISHED: 'off' },
      getLatestVersion,
    });
    expect(await loadPublished(off)).toBeNull();
    expect(getLatestVersion).not.toHaveBeenCalled();
  });

  it('never fails the build', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const offline = tools({
      getLatestVersion: async () => Promise.reject(new Error('offline')),
    });
    expect(await loadPublished(offline)).toBeNull();
  });
});

describe('llms text', () => {
  it('describes every feature, with its API and one example', () => {
    const text = renderComponent(project, component);
    expect(text).toContain(
      '### [Text](https://example.test/components/button/x/) (develop only)',
    );
    expect(text).toContain('BUTT-A01-F01. A button.');
    expect(text).toContain('- Property `label`');
    expect(text).toContain('```html');
    expect(text).toContain('published version 1.0.0');
  });

  it('keeps one top heading in the full file', () => {
    const full = renderFull(project, [component]);
    expect(full.match(/^# /gm)).toHaveLength(1);
    expect(full).toContain('## WarButton');
  });

  it('is built from the examples and package files', () => {
    expect(getProject(null).packages).toContain('WarUI.Blazor');
    expect(getProject(null).positioning).not.toBe('');
    expect(getProject(null).install).toContain('npm install');
    expect(getComponentSlugs()).toContain('button');
    expect(getComponent('button', null).features.length).toBeGreaterThan(0);
  });
});

describe('guide Markdown and link check', () => {
  it('turns headings, links and tables of the page into Markdown', () => {
    const text = getPageMarkdown(
      '<main><h1>Support</h1><p>See <a href="../tokens/">tokens</a>.</p><table><tr><th>A</th></tr><tr><td>1</td></tr></table></main>',
      new URL('https://example.test/guides/frameworks/'),
    );
    expect(text).toContain('# Support');
    expect(text).toContain('[tokens](https://example.test/guides/tokens/)');
    expect(text).toContain('| A |\n| --- |\n| 1 |');
  });

  it('names the page and the link that is broken', () => {
    const dist = mkdtempSync(join(tmpdir(), 'llms-'));
    mkdirSync(join(dist, 'here'));
    writeFileSync(join(dist, 'here', 'index.html'), '');
    writeFileSync(
      join(dist, 'llms.txt'),
      '[a](https://example.test/here/) [b](/gone/) [c](https://other.test/x)\n```\n[d](/in-code/)\n```\n',
    );
    const result = getBrokenLinks(dist, 'https://example.test');
    expect(result.broken).toEqual(['llms.txt -> /gone/']);
    expect(result.checked).toBe(2);
    rmSync(dist, { recursive: true, force: true });
  });

  it('ignores links shown as code', () => {
    expect(getLinks('`[x](/y)`')).toEqual([]);
  });
});
