import type { Example } from '../examples.js';
import {
  ssrFixtures,
  ssrModules,
  type SsrFixture,
  type SsrFixtureKey,
} from './fixtures.js';

/**
 * The live side of a server rendering example: the real server rendered page in
 * a frame, hydrated on demand, the same page with scripts blocked, and the HTML
 * the server sent.
 */
export function ssrExample(options: {
  featureId: string;
  title: string;
  description: string;
  /** One or two fixtures, for example a closed and an open sheet. */
  fixtures: readonly SsrFixtureKey[];
  expectedBehavior?: string;
}): Example {
  const { featureId, title, description, fixtures } = options;
  const fixture = ssrFixtures[fixtures[0]!];
  const { tag } = fixture;
  const source = `// server (Node, edge or build step)
import '@warlockcode/warui/ssr';
import '@warlockcode/warui/components/${fixture.component}/${tag}';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';

const markup = await collectResult(render(html\`<${tag}></${tag}>\`));

// browser: the hydration support must load before any component
await import('@lit-labs/ssr-client/lit-element-hydrate-support.js');
await import('@warlockcode/warui/components/${fixture.component}/${tag}');`;
  return {
    featureId,
    title,
    description,
    expectedBehavior:
      options.expectedBehavior ??
      'The server HTML is readable before and without scripts; hydration keeps the server nodes and reports no errors.',
    status: 'stable',
    element: tag,
    api: [
      {
        kind: 'module',
        name: '@warlockcode/warui/ssr',
        description: 'Import before server rendering. No effect in a browser.',
      },
    ],
    controls: [
      {
        type: 'select',
        name: 'fixture',
        label: 'Server state',
        default: fixtures[0]!,
        options: fixtures.map((value) => ({ value, label: value })),
      },
    ],
    sources: {
      html: source,
      react: source,
      angular: source,
      vue: source,
      blazor: `@* Blazor prerenders its own markup; Declarative Shadow DOM comes from the JavaScript server renderer. *@\n<War${fixture.component.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase())} />`,
    },
    async render(target, values) {
      const doc = target.ownerDocument;
      const key = String(values['fixture'] ?? fixtures[0]);
      const base = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');
      const url = `${base}/ssr/${key}/`;
      const node = <K extends keyof HTMLElementTagNameMap>(
        name: K,
        text = '',
      ) => {
        const element = doc.createElement(name);
        element.textContent = text;
        return element;
      };
      const frame = (label: string, src: string, scripts: boolean) => {
        const element = node('iframe');
        element.title = label;
        // Without allow-scripts the browser shows the server HTML untouched.
        element.setAttribute(
          'sandbox',
          scripts ? 'allow-scripts allow-same-origin' : '',
        );
        element.style.cssText =
          'inline-size:100%;block-size:16rem;border:1px solid var(--war-color-border,#999);border-radius:.5rem';
        element.src = src;
        return element;
      };
      const live = frame('Server page, hydrated', `${url}?delay=manual`, true);
      const still = frame('Server page, scripts blocked', url, false);
      const status = node('output', 'Not hydrated yet: this is server HTML.');
      status.setAttribute('data-ssr-status', '');
      const button = node('button', 'Hydrate');
      button.type = 'button';
      button.addEventListener('click', async () => {
        const report = await (
          live.contentWindow as Window | null
        )?.warSsrHydrate?.();
        if (!report) return;
        status.textContent = `hydrated: ${report.hydrated}, server nodes kept: ${report.nodesPreserved}, layout shift: ${report.layoutShift.toFixed(3)}, errors: ${report.errors.join('; ') || 'none'}`;
      });
      const html = node('pre', 'Loading the server HTML…');
      html.style.cssText = 'max-block-size:14rem;overflow:auto';
      html.tabIndex = 0;
      html.setAttribute('aria-label', 'HTML sent by the server');
      void globalThis
        .fetch?.(url)
        .then((response) => response.text())
        .then((text) => {
          const main = /<main[^>]*>([\s\S]*?)<\/main>/.exec(text)?.[1] ?? text;
          html.textContent = main.replace(
            /<style>[\s\S]*?<\/style>/g,
            '<style>…</style>',
          );
        })
        .catch(() => (html.textContent = 'The server page is not available.'));
      target.replaceChildren(
        node('h4', 'Hydrates in place'),
        live,
        button,
        status,
        node('h4', 'Scripts blocked'),
        still,
        node('h4', 'Server HTML'),
        html,
      );
      // The same record rendered by the browser alone, to compare. Overlays
      // stay closed so they do not cover the page.
      const record: SsrFixture = ssrFixtures[key as SsrFixtureKey];
      await ssrModules[record.component]!();
      const client = doc.createElement(record.tag);
      for (const [name, value] of Object.entries(record.attributes))
        if (name !== 'open') client.setAttribute(name, value);
      Object.assign(client, record.properties);
      client.innerHTML = record.children ?? '';
      target.append(node('h4', 'Client rendered, for comparison'), client);
    },
  };
}
