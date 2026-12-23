// @vitest-environment node
/// <reference types="vite/client" />
import { expect, it } from 'vitest';
import './ssr.js';
import { renderToString } from './test-support/ssr-test.js';

const modules = import.meta.glob('./components/*/war-*.ts');

/** Attributes that reach dynamic CSS inside a style element. */
const STYLE_CASES: [string, Record<string, string>][] = [
  ['war-grid-system', { 'print-columns': '2' }],
  ['war-grid-system', { columns: '4', 'show-overlay': '' }],
  ['war-color-picker', { inline: '' }],
  ['war-button', { responsive: 'container', 'container-name': 'card' }],
];

it('renders every component with no attributes in plain Node', async () => {
  const tags: string[] = [];
  const define = customElements.define.bind(customElements);
  customElements.define = (name, ctor, options) => {
    tags.push(name);
    define(name, ctor, options);
  };
  // Only the component's own entry: `<name>/war-<name>.ts`.
  for (const [path, load] of Object.entries(modules))
    if (/\/([\w-]+)\/war-\1\.ts$/.test(path)) await load();

  const failures: string[] = [];
  for (const tag of tags) {
    try {
      await renderToString({ tag, attributes: {}, properties: {} });
    } catch (error) {
      failures.push(`${tag}: ${String(error).split('\n')[0]}`);
    }
  }
  for (const [tag, attributes] of STYLE_CASES) {
    try {
      await renderToString({ tag, attributes, properties: {} });
    } catch (error) {
      failures.push(`${tag} ${JSON.stringify(attributes)}: ${String(error).split('\n')[0]}`);
    }
  }
  expect(tags.length).toBeGreaterThan(100);
  expect(failures).toEqual([]);
}, 120_000);
