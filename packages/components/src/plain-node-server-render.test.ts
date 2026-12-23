// @vitest-environment node
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import './ssr.js';
import { renderToString } from './test-support/ssr-test.js';

/** Tags that cannot render yet, each with the reason. Remove an entry when it is fixed. */
const KNOWN_FAILURES: Record<string, string> = {
  'war-bar-chart':
    'a binding inside <title>, which server rendering cannot mark (fixed on its own branch).',
  'war-diagram':
    'a binding inside <title> in diagram-render.ts (fixed with the chart titles).',
};

it('renders every component with no attributes in plain Node', async () => {
  const root = fileURLToPath(new URL('./components', import.meta.url));
  const tags: string[] = [];
  const define = customElements.define.bind(customElements);
  customElements.define = (name, ctor, options) => {
    tags.push(name);
    define(name, ctor, options);
  };
  for (const name of readdirSync(root))
    if (existsSync(`${root}/${name}/war-${name}.ts`))
      await import(/* @vite-ignore */ `./components/${name}/war-${name}.ts`);

  const failures: string[] = [];
  for (const tag of tags) {
    if (tag in KNOWN_FAILURES) continue;
    try {
      await renderToString({ tag, attributes: {}, properties: {} });
    } catch (error) {
      failures.push(`${tag}: ${String(error).split('\n')[0]}`);
    }
  }
  expect(tags.length).toBeGreaterThan(100);
  expect(failures).toEqual([]);
}, 120_000);
