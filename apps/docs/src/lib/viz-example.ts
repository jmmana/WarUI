import type { Control, Example, Framework } from './examples.js';
import { demoActions } from './kit-example.js';

export { check, choice } from './element-example.js';

export type Values = Readonly<Record<string, string | boolean | number>>;

export interface VizContext<E extends HTMLElement> {
  element: E;
  target: HTMLElement;
  doc: Document;
  values: Values;
  /** Appends one line to the live log. */
  log: (line: string) => void;
  /** Adds a host button above the example. */
  button(label: string, run: () => unknown): HTMLButtonElement;
  /** Creates another real element and appends it to `host` (default: the stage). */
  add(props?: Record<string, unknown>, host?: HTMLElement): E;
  /** A named live read-out below the stage. */
  panel(label: string): HTMLOutputElement;
}

export interface VizDemo<E extends HTMLElement> {
  id: string;
  title: string;
  /** What the reader should observe. */
  expected: string;
  props?: Record<string, unknown>;
  /** Light DOM content of the element. */
  markup?: string;
  controls?: readonly Control[];
  /** Props derived from the control values. */
  from?: (values: Values) => Record<string, unknown>;
  setup?: (context: VizContext<E>) => void | Promise<void>;
  /** Extra script lines for the HTML source. */
  code?: string;
  sources?: Partial<Example['sources']>;
}

export interface VizConfig {
  tag: string;
  /** Component name, for example `WarSparkline`. */
  name: string;
  events: readonly string[];
  load: () => Promise<unknown>;
  /** Properties whose Blazor parameter is a `JsonElement`. */
  blazorJson?: readonly string[];
  /** Properties applied to every instance. */
  defaults?: Record<string, unknown>;
}

const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const pascal = (name: string) => name[0]!.toUpperCase() + name.slice(1);
const json = (value: unknown) =>
  JSON.stringify(value, (_, item: unknown) =>
    typeof item === 'function' ? String(item) : item,
  ) ?? String(value);

// A long series is cut to its first items in the source shown on the page; the live example still
// gets all of it. Inlined whole in every framework tab, the 60,000 candles of one example made its
// page larger than the 25 MiB a Cloudflare Pages file may have, and the docs deploy failed.
export const SOURCE_ITEMS = 20;
const SOURCE_CHARS = 100_000;
const shortened = (value: unknown) =>
  Array.isArray(value) &&
  value.length > SOURCE_ITEMS &&
  json(value).length > SOURCE_CHARS
    ? value.slice(0, SOURCE_ITEMS)
    : value;

export function vizSource(
  config: Pick<VizConfig, 'tag' | 'name' | 'blazorJson'>,
  frame: Framework,
  props: Record<string, unknown>,
  markup = '',
  code = '',
): string {
  const tag = {
    html: config.tag,
    react: config.name,
    angular: `${config.tag}-angular`,
    vue: config.name,
    blazor: config.name,
  }[frame];
  const scripted: string[] = [];
  const attributes = Object.entries(props).map(([name, full]) => {
    const value = shortened(full);
    if (value === undefined) return '';
    const scalar = typeof value !== 'object' && typeof value !== 'function';
    const literal = json(value).replaceAll('"', "'");
    if (frame === 'html') {
      if (!scalar || value === false) {
        if (value !== full)
          scripted.push(
            `// The first ${SOURCE_ITEMS} of the ${(full as unknown[]).length} items of the example.`,
          );
        scripted.push(
          typeof value === 'function'
            ? `element.${name} = ${String(value)};`
            : `element.${name} = ${json(value)};`,
        );
        return '';
      }
      return value === true ? kebab(name) : `${kebab(name)}="${String(value)}"`;
    }
    if (frame === 'blazor' && config.blazorJson?.includes(name))
      return `${pascal(name)}="@(System.Text.Json.JsonSerializer.SerializeToElement(${scalar ? `"${String(value)}"` : name}))"`;
    if (typeof value === 'string')
      return `${frame === 'react' ? name : frame === 'blazor' ? pascal(name) : kebab(name)}="${value}"`;
    if (frame === 'react')
      return `${name}={${typeof value === 'function' ? String(value) : literal}}`;
    if (frame === 'blazor')
      return scalar
        ? `${pascal(name)}="${String(value)}"`
        : `${pascal(name)}="@${name}"`;
    return frame === 'angular'
      ? `[${name}]="${typeof value === 'function' ? name : literal}"`
      : `:${kebab(name)}="${typeof value === 'function' ? name : literal}"`;
  });
  const open = [tag, ...attributes.filter(Boolean)].join('\n  ');
  const element = `<${open}>${markup}</${tag}>`;
  if (frame !== 'html' || (!scripted.length && !code)) return element;
  const lines = [
    "import '@warlockcode/warui';",
    `const element = document.querySelector('${config.tag}');`,
    ...scripted,
    ...(code ? [code] : []),
  ];
  return `${element}\n<script type="module">\n  ${lines.join('\n  ')}\n</script>`;
}

/** Returns the factory that turns a short description into a live example of one element. */
export function defineViz<
  E extends HTMLElement & { updateComplete: Promise<unknown> },
>(config: VizConfig) {
  return (demo: VizDemo<E>): Example => {
    const props = {
      ...demo.props,
      ...demo.from?.(
        Object.fromEntries(
          (demo.controls ?? []).map((c) => [c.name, c.default!]),
        ),
      ),
    };
    const source = (frame: Framework) =>
      demo.sources?.[frame] ??
      vizSource(config, frame, props, demo.markup, demo.code);
    return {
      featureId: demo.id,
      title: demo.title,
      description: demo.expected,
      expectedBehavior: demo.expected,
      element: config.tag,
      status: 'stable',
      controls: demo.controls ?? [],
      sources: {
        html: source('html'),
        react: source('react'),
        angular: source('angular'),
        vue: source('vue'),
        blazor: source('blazor'),
      },
      async render(target, values) {
        await config.load();
        const doc = target.ownerDocument;
        target.style.inlineSize = '100%';
        const box = (css: string) => {
          const node = doc.createElement('div');
          node.style.cssText = css;
          return node;
        };
        const toolbar = box('display:flex;flex-wrap:wrap;gap:0.5rem');
        const stage = box(
          'display:flex;flex-wrap:wrap;gap:1rem;align-items:center;margin-block:0.5rem',
        );
        const panels = box('display:grid;gap:0.25rem');
        const output = doc.createElement('output');
        output.setAttribute('role', 'log');
        output.style.cssText =
          'display:block;white-space:pre-wrap;font-family:monospace;font-size:0.8em';
        const lines: string[] = [];
        const log = (line: string) => {
          lines.push(line);
          output.textContent = lines.slice(-8).join('\n');
        };
        const add = (
          own: Record<string, unknown> = {},
          host: HTMLElement = stage,
        ) => {
          const element = doc.createElement(config.tag) as unknown as E;
          Object.assign(element, config.defaults, own);
          host.append(element);
          return element;
        };
        target.replaceChildren(toolbar, stage, panels, output);
        const element = add({ ...demo.props, ...demo.from?.(values) });
        if (demo.markup) element.innerHTML = demo.markup;
        for (const name of config.events)
          stage.addEventListener(name, (event) =>
            log(`${name} ${json((event as CustomEvent).detail)}`),
          );
        const button = (label: string, run: () => unknown) => {
          const node = doc.createElement('button');
          node.type = 'button';
          node.textContent = label;
          node.addEventListener('click', () => {
            demoActions.set(node, run());
          });
          toolbar.append(node);
          return node;
        };
        const panel = (label: string) => {
          const node = doc.createElement('output');
          node.setAttribute('aria-label', label);
          node.style.cssText =
            'display:block;white-space:pre-wrap;font-family:monospace;font-size:0.8em';
          panels.append(node);
          return node;
        };
        await element.updateComplete;
        try {
          await demo.setup?.({
            element,
            target: stage,
            doc,
            values,
            log,
            button,
            add,
            panel,
          });
        } catch (error) {
          console.error(demo.id, error);
          throw error;
        }
      },
    };
  };
}
