// Writes each built guide page also as Markdown next to it (guides/<name>.md), from the built HTML.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Window } from 'happy-dom';

const SKIP = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'BUTTON', 'SVG', 'svg', 'NAV']);

const getInline = (node, base) => {
  if (node.nodeType === 3) return node.textContent.replace(/\s+/g, ' ');
  if (node.nodeType !== 1 || SKIP.has(node.tagName)) return '';
  const text = [...node.childNodes].map((child) => getInline(child, base)).join('');
  if (node.tagName === 'CODE') return `\`${node.textContent.trim()}\``;
  const href = node.tagName === 'A' ? node.getAttribute('href') : null;
  return href ? `[${text.trim()}](${new URL(href, base).href})` : text;
};

const getTable = (table, base) => {
  const rows = [...table.querySelectorAll('tr')].map((row) =>
    [...row.children].map((cell) => getInline(cell, base).trim().replace(/\|/g, '\\|')));
  if (!rows.length) return '';
  const line = (cells) => `| ${cells.join(' | ')} |`;
  return [line(rows[0]), line(rows[0].map(() => '---')), ...rows.slice(1).map(line)].join('\n');
};

const getBlocks = (node, base) =>
  [...node.children].flatMap((child) => {
    if (SKIP.has(child.tagName)) return [];
    const heading = /^H([1-6])$/.exec(child.tagName);
    if (heading) return [`${'#'.repeat(Number(heading[1]))} ${getInline(child, base).trim()}`];
    if (child.tagName === 'P') return [getInline(child, base).trim()];
    if (child.tagName === 'PRE') return [`\`\`\`\n${child.textContent.trimEnd()}\n\`\`\``];
    if (child.tagName === 'TABLE') return [getTable(child, base)];
    if (child.tagName === 'UL' || child.tagName === 'OL')
      return [[...child.children].map((item) => `- ${getInline(item, base).trim()}`).join('\n')];
    if (child.querySelector('h1,h2,h3,h4,p,pre,table,ul,ol')) return getBlocks(child, base);
    const text = getInline(child, base).trim();
    return text ? [text] : [];
  });

/** The Markdown of the main content of one built page; `url` resolves its links. */
export function getPageMarkdown(html, url) {
  const window = new Window({ settings: { disableJavaScriptEvaluation: true, disableCSSFileLoading: true, disableIframePageLoading: true } });
  window.document.write(html);
  const main = window.document.querySelector('main') ?? window.document.body;
  const text = getBlocks(main, url).filter(Boolean).join('\n\n');
  window.close();
  return `${text}\n`;
}

export function writeGuides(dist, origin, base = '/') {
  const guides = join(dist, 'guides');
  let written = 0;
  for (const entry of readdirSync(guides, { withFileTypes: true })) {
    const page = join(guides, entry.name, 'index.html');
    if (!entry.isDirectory() || !existsSync(page)) continue;
    const url = new URL(`${base.replace(/\/?$/, '/')}guides/${entry.name}/`, origin);
    writeFileSync(join(guides, `${entry.name}.md`), getPageMarkdown(readFileSync(page, 'utf8'), url));
    written += 1;
  }
  return written;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const written = writeGuides(
    fileURLToPath(new URL('../dist/', import.meta.url)),
    process.env.DOCS_SITE ?? 'https://warui.warlockcode.com',
    process.env.DOCS_BASE ?? '/',
  );
  console.log(`write-guide-markdown: ${written} pages`);
}
