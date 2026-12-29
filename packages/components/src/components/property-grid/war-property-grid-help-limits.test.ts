import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../index.js';
import { createGrid } from './property-grid-test-utils.js';
import {
  formatBlocks,
  formatInline,
  type MarkdownOptions,
} from './help-markdown.js';
import { parseHelpHtml } from './help-sanitize.js';
import type { WarPropertyHelp } from './help-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

const open = async (
  descriptors: WarPropertyGrid['descriptors'],
  help?: WarPropertyHelp,
) => {
  const grid = await createGrid({
    value: { width: 1, height: 2 },
    descriptors,
    help,
  });
  await grid.focusProperty('width');
  await grid.updateComplete;
  return grid;
};

const getPanel = (grid: WarPropertyGrid) =>
  grid.renderRoot.querySelector<HTMLElement>('[part="description"]')!;

const getSpoken = (grid: WarPropertyGrid) =>
  [...grid.renderRoot.querySelectorAll('span.hidden[id]')]
    .map((node) => node.textContent.trim())
    .join('|');

const getLinks = (grid: WarPropertyGrid) => [
  ...getPanel(grid).querySelectorAll('a'),
];

const getHtml = (source: string, help?: WarPropertyHelp) => {
  const box = document.createElement('div');
  box.append(...parseHelpHtml(source, help).nodes);
  return box.innerHTML;
};

describe('war-property-grid: limits of help content', () => {
  it('PROP-A18-F11 names the focused property of a shared text', async () => {
    const shared = { description: '<a href="https://a.test/">x</a>' };
    const grid = await open(
      { width: shared, height: shared },
      { allowHtml: true },
    );
    await grid.focusProperty('height');
    await grid.updateComplete;
    const seen: string[] = [];
    grid.addEventListener('war-help-link-click', (event) => {
      seen.push((event as CustomEvent<{ path: string }>).detail.path);
      event.preventDefault();
    });
    getLinks(grid)[0]!.click();
    expect(seen).toEqual(['height']);
  });

  it('PROP-A18-F11 limits only web pages of another origin', async () => {
    const grid = await open(
      {
        width: {
          description:
            '[m](mailto:a@b.test) [t](tel:123) [i](/in) [c](https://Docs.test/a) [o](https://other.test/)',
        },
      },
      { format: 'markdown', links: { allowedDomains: ['Docs.Test'] } },
    );
    expect(getLinks(grid).map((a) => a.getAttribute('href'))).toEqual([
      'mailto:a@b.test',
      'tel:123',
      '/in',
      'https://Docs.test/a',
    ]);
  });

  it('PROP-A18-F11 opens and marks only external links by default', async () => {
    const source = '[i](/in) [e](https://a.test/)';
    const grid = await open(
      { width: { description: source } },
      { format: 'markdown' },
    );
    const [inside, outside] = getLinks(grid);
    expect(inside!.target).toBe('_self');
    expect(inside!.textContent).not.toContain('new tab');
    expect(outside!.target).toBe('_blank');
    expect(outside!.textContent).toContain('(opens in new tab)');
    grid.help = {
      format: 'markdown',
      links: { target: '_blank', externalIndicator: false },
    };
    await grid.updateComplete;
    expect(getLinks(grid).map((a) => a.target)).toEqual(['_blank', '_blank']);
    expect(getPanel(grid).textContent).not.toContain('new tab');
  });

  it('PROP-A18-F12 draws nothing for an unusable address', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const grid = await open({
      width: { description: 'x', docUrl: 'javascript:x' },
    });
    expect(getPanel(grid).textContent).not.toContain('Learn more');
    expect(warn).toHaveBeenCalled();
    warn.mockClear();
    grid.descriptors = { width: { description: 'x' } };
    grid.help = {
      docUrlBuilder: () => {
        throw new Error('no');
      },
    };
    await grid.updateComplete;
    expect(getPanel(grid).textContent).not.toContain('Learn more');
    expect(warn).toHaveBeenCalled();
  });

  it('PROP-A18-F20 keeps the words of HTML blocks apart', async () => {
    const grid = await open(
      {
        width: {
          description:
            '<ul><li>one</li><li>two</li></ul><p>a<br>b <img src="/a.png" alt="map">c</p>',
        },
      },
      { allowHtml: true },
    );
    expect(getSpoken(grid)).toContain('one two a b map c');
  });

  it('PROP-A18-F20 leaves decoration out of the spoken text', async () => {
    const grid = await open(
      { width: { description: 'see [docs](https://a.test/) now' } },
      { format: 'markdown' },
    );
    expect(getSpoken(grid)).toContain('see docs (opens in new tab) now');
  });

  // The reading alone is timed: drawing thousands of nodes in the test DOM
  // says nothing about the expressions.
  it.each([
    ['[', 100_000],
    ['- ', 30_000],
    ['*a', 50_000],
    ['[a](', 25_000],
    ['-', 50_000],
  ])('PROP-A18-F09 reads hostile %s in time', (piece, count) => {
    const source = `a|b\n${piece.repeat(count)}x`;
    const options: MarkdownOptions = {
      features: new Set(['tables', 'lists', 'code', 'links', 'emphasis']),
      level: 3,
      renderLink: (_address, content) => content,
    };
    const before = performance.now();
    formatBlocks(source, options);
    formatInline(source, options);
    expect(performance.now() - before).toBeLessThan(500);
  });

  it('PROP-A18-F09 draws a hostile text, cut at 20,000 characters', async () => {
    const grid = await open(
      { width: { description: '['.repeat(100_000) } },
      { format: 'markdown' },
    );
    expect(getPanel(grid).querySelector('p')!.textContent).toHaveLength(20_000);
  });

  it('PROP-A18-F10 lets a sanitizer replace the lists, not the floor', () => {
    const sanitizer = (source: string) => source;
    const source =
      '<details open onclick="x" style="a" data-a="1"><summary>s</summary><img src="data:text/html,x" poster="javascript:1"><a href="javascript:1" xlink:href="javascript:1">x</a><svg></svg></details>';
    expect(getHtml(source, { sanitizer })).toBe(
      '<details open="" data-a="1"><summary>s</summary><img><a>x</a></details>',
    );
    expect(getHtml(source, { sanitizer, allowedTags: ['a'] })).toBe(
      's<a>x</a>',
    );
  });
});
