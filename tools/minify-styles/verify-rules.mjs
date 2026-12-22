// Proof that the build step changes no rule: loads every built component twice,
// as tsc wrote it and minified, and compares what Chromium parses.
//   tsc -b packages/core packages/themes packages/components
//   node tools/minify-styles/verify-rules.mjs      (before the minify step)
import { createServer } from 'vite';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { findCssTemplates, minifySourceStyles } from './minify-source.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dist = `${root}packages/components/dist/`;
const modules = readdirSync(dist, { recursive: true, encoding: 'utf8' })
  .filter((name) => name.endsWith('.js') && !/(^|\/)(testing|ssr)/.test(name))
  .sort();

/** Serves the built files as they ship (native modules), minified or not. */
async function startServer(minified) {
  const plugin = {
    name: 'minify',
    enforce: 'pre',
    transform: (code, id) =>
      id.startsWith(dist) && id.endsWith('.js')
        ? { code: minifySourceStyles(code, id), map: null }
        : null,
  };
  const server = await createServer({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [...(minified ? [plugin] : []), pagePlugin],
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { port: 0, hmr: false, watch: null },
  });
  await server.listen();
  return server;
}

/** Answers `/` with an empty page. */
const pagePlugin = {
  name: 'page',
  configureServer: (server) => {
    server.middlewares.use((request, response, next) => {
      if (request.url !== '/') return next();
      response.setHeader('content-type', 'text/html');
      response.end('<!doctype html>');
    });
  },
};

/**
 * Installs `window.__writeRules`: every rule written back from the parsed
 * sheet. Selectors and media or container conditions are compared as Chromium
 * serialises them; only the places where the step removes a space (after `(`,
 * before `)`, around `,`, and after `:` in a condition) are evened out, in
 * declaration values and @supports, never before `(` or after `)`.
 */
function installRuleWriter() {
  const tidy = (text) =>
    text
      .replace(/\s+/g, ' ')
      .replace(/\( /g, '(')
      .replace(/ \)/g, ')')
      .replace(/ ?, ?/g, ',')
      .trim();
  const writeHeader = (rule) => {
    if (rule.selectorText !== undefined) return rule.selectorText;
    if (rule.keyText !== undefined) return rule.keyText;
    if (rule instanceof CSSSupportsRule)
      return `@supports ${tidy(rule.conditionText).replace(/: /g, ':')}`;
    if (rule.conditionText !== undefined)
      return `${rule.constructor.name} ${rule.containerName ?? ''} ${rule.conditionText}`;
    return rule.cssText.split('{')[0].trim();
  };
  const writeRule = (rule) => {
    const body = rule.style ? tidy(rule.style.cssText) : '';
    const nested = [...(rule.cssRules ?? [])].map(writeRule).join('\n');
    // A rule with neither, such as `@layer a, b;`, is compared whole.
    if (!rule.style && !rule.cssRules) return tidy(rule.cssText);
    return `${writeHeader(rule)} {${body}${nested && `\n${nested}\n`}}`;
  };
  window.__writeRules = (text) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(text);
    return [...sheet.cssRules].map(writeRule).join('\n');
  };
  // The comparison must still see a lost space, or it proves nothing.
  const broken = [
    [':not(.a) .b {}', ':not(.a).b {}'],
    ['a :focus {}', 'a:focus {}'],
    [
      '@media (width > 1px) and (hover) { a {} }',
      '@media (width > 1px) and(hover) { a {} }',
    ],
    ['a { margin: calc(var(--x) - 1px) }', 'a { margin: calc(var(--x)- 1px) }'],
  ];
  for (const [one, other] of broken)
    if (window.__writeRules(one) === window.__writeRules(other))
      throw new Error(`the comparison does not tell apart: ${one}`);
}

/** Runs in the page: every exported style, parsed and written back. */
async function readRules(names) {
  const found = {};
  const failed = [];
  const add = (key, value) => {
    if (Array.isArray(value))
      value.forEach((item, at) => add(`${key}.${at}`, item));
    else if (typeof value?.cssText === 'string')
      found[key] = window.__writeRules(value.cssText);
  };
  for (const file of names) {
    let module;
    try {
      module = await import(`/${file}`);
    } catch (error) {
      failed.push(`${file}: ${error.message}`);
      continue;
    }
    for (const [name, value] of Object.entries(module)) {
      const key = `${file}#${name}`;
      add(key, value);
      if (
        typeof value === 'function' &&
        value.prototype instanceof HTMLElement
      ) {
        value.finalize?.();
        add(`${key}.styles`, value.elementStyles);
      }
    }
  }
  return { found, failed };
}

/** Reads every style from one server in a fresh page. */
async function readStyles(browser, server) {
  const page = await browser.newPage();
  await page.goto(server.resolvedUrls.local[0]);
  await page.evaluate(installRuleWriter);
  const styles = await page.evaluate(
    readRules,
    modules.map((name) => `packages/components/dist/${name}`),
  );
  return { page, ...styles };
}

/** Parses each literal on its own, so styles no export reaches are covered too. */
function readLiterals(texts) {
  return texts.map((text) =>
    window.__writeRules(text.includes('{') ? text : `x{${text}}`),
  );
}

/** Lists the text of every literal of every module, expressions as names. */
function listLiterals(minified) {
  return modules.flatMap((name) => {
    let code = readFileSync(`${dist}${name}`, 'utf8');
    if (minified) code = minifySourceStyles(code, name);
    return findCssTemplates(code, name).map((ranges) =>
      ranges
        .map(([from, to]) => code.slice(from, to))
        .reduce((all, chunk, at) => `${all}__e${at}__${chunk}`)
        .replaceAll('\\\\', '\\'),
    );
  });
}

// A dist that is already minified would compare equal to itself and prove nothing.
if (
  modules.every((name) => {
    const code = readFileSync(`${dist}${name}`, 'utf8');
    return minifySourceStyles(code, name) === code;
  })
)
  throw new Error(
    'dist is already minified: delete dist and .tsbuildinfo, run tsc again',
  );

const browser = await chromium.launch();
const results = [];
for (const minified of [false, true]) {
  const server = await startServer(minified);
  const { page, found, failed } = await readStyles(browser, server);
  results.push({
    styles: found,
    failed,
    literals: await page.evaluate(readLiterals, listLiterals(minified)),
  });
  await page.close();
  await server.close();
}
await browser.close();
const [before, after] = results;
const keys = new Set([
  ...Object.keys(before.styles),
  ...Object.keys(after.styles),
]);
const changed = [...keys].filter(
  (key) => before.styles[key] !== after.styles[key],
);
const literals = before.literals.filter(
  (text, at) => text !== after.literals[at],
);
const rules = Object.values(before.styles).join('\n').split('\n').length;
console.log(
  `modules ${modules.length}, exported styles ${keys.size}, rules ${rules}, different ${changed.length}`,
);
console.log(
  `modules that did not load: ${before.failed.length} before, ${after.failed.length} after`,
  before.failed.slice(0, 8),
);
console.log(`literals ${before.literals.length}, different ${literals.length}`);
/** Shows both sides around the first place where two texts differ. */
function formatDifference(one = '', other = '') {
  let at = 0;
  while (at < one.length && one[at] === other[at]) at++;
  const cut = (text) =>
    JSON.stringify(text.slice(Math.max(0, at - 90), at + 60));
  return `\n  was ${cut(one)}\n  now ${cut(other)}`;
}

for (const key of changed.slice(0, 8))
  console.log(
    'DIFF',
    key,
    formatDifference(before.styles[key], after.styles[key]),
  );
const pairs = before.literals.map((text, at) => [text, after.literals[at]]);
for (const [one, other] of pairs
  .filter(([one, other]) => one !== other)
  .slice(0, 8))
  console.log('DIFF literal', formatDifference(one, other));
process.exit(changed.length || literals.length ? 1 : 0);
