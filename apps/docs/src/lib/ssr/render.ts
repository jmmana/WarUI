// Server only: renders a fixture with @lit-labs/ssr (Declarative Shadow DOM).
import '@warlockcode/warui/ssr';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { ssrModules, type SsrFixture } from './fixtures.js';

const quote = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

export async function renderFixture(fixture: SsrFixture): Promise<string> {
  const { tag, component, attributes, properties = {}, children } = fixture;
  const after = fixture.after ?? '';
  const load = ssrModules[component];
  if (!load) throw new Error(`No component module for ${tag}`);
  await load();
  // A template is built from the record: static markup, one binding per property.
  const parts = [
    `<${tag}` +
      Object.entries(attributes)
        .map(([name, value]) => ` ${name}="${quote(value)}"`)
        .join(''),
  ];
  const values: unknown[] = [];
  for (const [name, value] of Object.entries(properties)) {
    parts[parts.length - 1] += ` .${name}=`;
    parts.push('');
    values.push(value);
  }
  parts[parts.length - 1] += `>${children ?? ''}</${tag}>${after}`;
  const strings = Object.assign(parts, {
    raw: parts,
  }) as unknown as TemplateStringsArray;
  return collectResult(render(html(strings, ...values)));
}
