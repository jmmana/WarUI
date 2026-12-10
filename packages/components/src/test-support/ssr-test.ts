/**
 * SSR test helper: render any registered Lit element to an HTML string with
 * Declarative Shadow DOM (`@lit-labs/ssr`), then mount that string in the
 * happy-dom document and assert on it, before or after hydration.
 *
 * Test-only. Import from `src/test-support/ssr-test.js`; it is not shipped.
 */
import '../ssr.js';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html, type TemplateResult } from 'lit';

export interface SsrElementSpec {
  /** Registered tag name, for example `war-button`. */
  tag: string;
  /** Static attributes. `true` renders a boolean attribute. */
  attributes?: Record<string, string | boolean>;
  /** Properties bound before rendering (`.name=${value}`). */
  properties?: Record<string, unknown>;
  /** Light DOM markup, for example a label or slotted nodes. */
  children?: string;
}

const escapeAttribute = (value: string): string =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

function template(spec: SsrElementSpec): TemplateResult {
  const parts = [`<${spec.tag}`];
  for (const [name, value] of Object.entries(spec.attributes ?? {})) {
    if (value === false) continue;
    parts[0] +=
      value === true ? ` ${name}` : ` ${name}="${escapeAttribute(value)}"`;
  }
  const values: unknown[] = [];
  for (const [name, value] of Object.entries(spec.properties ?? {})) {
    parts[parts.length - 1] += ` .${name}=`;
    parts.push('');
    values.push(value);
  }
  parts[parts.length - 1] += `>${spec.children ?? ''}</${spec.tag}>`;
  const strings = Object.assign(parts, {
    raw: parts,
  }) as unknown as TemplateStringsArray;
  return html(strings, ...values);
}

/** Renders a registered element (or any Lit template) to an HTML string. */
export async function renderToString(
  input: SsrElementSpec | TemplateResult,
): Promise<string> {
  const result = 'strings' in input ? input : template(input);
  return collectResult(render(result));
}

export interface MountedSsr<T extends HTMLElement = HTMLElement> {
  host: HTMLElement;
  element: T;
  /** Removes the mounted markup. */
  dispose(): void;
}

/**
 * Parses server markup into the document without running client code: the
 * element is created and upgraded by the parser, so call this with the
 * component module already imported to hydrate, or without it to inspect the
 * pre-hydration markup.
 */
export function mountServerHtml<T extends HTMLElement = HTMLElement>(
  markup: string,
  tag: string,
): MountedSsr<T> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const element = host.querySelector<T>(tag);
  if (!element) throw new Error(`No <${tag}> in the server markup`);
  return { host, element, dispose: () => host.remove() };
}

/** The element's rendered shadow markup, taken from the server string. */
export function shadowMarkup(markup: string): string {
  return (
    /<template[^>]*shadowroot(?:mode)?="open"[^>]*>([\s\S]*?)<\/template>/.exec(
      markup,
    )?.[1] ?? ''
  );
}

/** Renders, mounts and waits for the client element to finish updating. */
export async function hydrate<T extends HTMLElement = HTMLElement>(
  input: SsrElementSpec,
): Promise<MountedSsr<T> & { markup: string }> {
  const markup = await renderToString(input);
  const mounted = mountServerHtml<T>(markup, input.tag);
  await (mounted.element as unknown as { updateComplete?: Promise<unknown> })
    .updateComplete;
  return { ...mounted, markup };
}
