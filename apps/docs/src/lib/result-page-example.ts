import type { WarResultPage } from '@warlockcode/warui';
import type { Control, Example, Framework } from './examples.js';

export { check, choice } from './element-example.js';

export type ResultProps = Partial<
  Omit<
    WarResultPage,
    'status' | 'preset' | 'details' | 'resolvedStatus' | keyof HTMLElement
  >
> & {
  status?: string;
  preset?: string;
  details?: unknown;
  heading?: string;
  actions?: unknown;
  code?: string;
  gap?: string;
  label?: string;
  theme?: string;
  variant?: string;
  locale?: string;
  dir?: string;
  lang?: string;
};

export type Values = Readonly<Record<string, string | boolean | number>>;
export type Log = (line: string) => void;

export interface ResultContext {
  element: WarResultPage;
  target: HTMLElement;
  doc: Document;
  log: Log;
  values: Values;
  /** Adds a host button above the log. */
  button(label: string, run: () => unknown): HTMLButtonElement;
}

export interface ResultDemo {
  id: string;
  title: string;
  /** What the reader should observe. */
  expected: string;
  description?: string;
  props?: ResultProps;
  /** Light DOM content of the element. */
  markup?: string;
  controls?: readonly Control[];
  /** Props derived from the control values. */
  from?: (values: Values) => ResultProps;
  setup?: (context: ResultContext) => void | Promise<void>;
  sources?: Partial<Example['sources']>;
}

const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const pascal = (name: string) => name[0]!.toUpperCase() + name.slice(1);

export function resultSource(
  frame: Framework,
  props: ResultProps,
  markup = '',
): string {
  const tag = {
    html: 'war-result-page',
    react: 'WarResultPage',
    angular: 'war-result-page-angular',
    vue: 'WarResultPage',
    blazor: 'WarResultPage',
  }[frame];
  const scripted: string[] = [];
  const attributes = Object.entries(props).map(([name, value]) => {
    const scalar = typeof value !== 'object';
    if (frame === 'html') {
      if (!scalar) {
        scripted.push(`page.${name} = ${JSON.stringify(value, null, 2)};`);
        return '';
      }
      if (value === true) return kebab(name);
      return `${kebab(name)}="${String(value)}"`;
    }
    const literal = JSON.stringify(value).replaceAll('"', "'");
    if (frame === 'blazor') {
      const json = ['status', 'preset', 'variant', 'layout', 'theme'];
      if (!scalar || json.includes(name) || name === 'actionsAlign')
        return `${pascal(name)}="@(System.Text.Json.JsonSerializer.SerializeToElement(${scalar ? `"${String(value)}"` : `new object[] { /* ${literal} */ }`}))"`;
      return `${pascal(name)}="${String(value)}"`;
    }
    if (typeof value === 'string')
      return `${frame === 'react' ? name : kebab(name)}="${value}"`;
    if (frame === 'react') return `${name}={${literal}}`;
    return frame === 'angular'
      ? `[${name}]="${literal}"`
      : `:${kebab(name)}="${literal}"`;
  });
  const open = [tag, ...attributes.filter(Boolean)].join('\n  ');
  const element = `<${open}>${markup}</${tag}>`;
  if (frame !== 'html' || !scripted.length) return element;
  return `${element}\n<script type="module">\n  import '@warlockcode/warui';\n  const page = document.querySelector('war-result-page');\n  ${scripted.join('\n  ')}\n</script>`;
}

const EVENTS = [
  'war-action',
  'war-status-change',
  'war-details-toggle',
  'war-code-copy',
  'war-a11y-warning',
] as const;

export function resultDemo(demo: ResultDemo): Example {
  const props = {
    ...demo.props,
    ...demo.from?.(
      Object.fromEntries(
        (demo.controls ?? []).map((control) => [
          control.name,
          control.default!,
        ]),
      ),
    ),
  };
  const source = (frame: Framework) =>
    demo.sources?.[frame] ?? resultSource(frame, props, demo.markup);
  return {
    featureId: demo.id,
    title: demo.title,
    description: demo.description ?? demo.expected,
    expectedBehavior: demo.expected,
    element: 'war-result-page',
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
      await import('@warlockcode/warui/components/result-page/war-result-page');
      const doc = target.ownerDocument;
      target.style.inlineSize = '100%';
      const element = doc.createElement('war-result-page');
      const toolbar = doc.createElement('div');
      toolbar.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.5rem';
      const output = doc.createElement('output');
      output.setAttribute('role', 'log');
      output.style.cssText =
        'display:block;white-space:pre-wrap;font-family:monospace';
      const lines: string[] = [];
      const log: Log = (line) => {
        lines.push(line);
        output.textContent = lines.slice(-8).join('\n');
      };
      for (const name of EVENTS)
        element.addEventListener(name, (event) =>
          log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
        );
      if (demo.markup) element.innerHTML = demo.markup;
      Object.assign(element, demo.props, demo.from?.(values));
      const button = (label: string, run: () => unknown) => {
        const node = doc.createElement('button');
        node.type = 'button';
        node.textContent = label;
        node.addEventListener('click', () => void run());
        toolbar.append(node);
        return node;
      };
      target.replaceChildren(toolbar, element, output);
      await element.updateComplete;
      try {
        await demo.setup?.({
          element,
          target,
          doc,
          log,
          values,
          button,
        });
      } catch (error) {
        console.error(demo.id, error);
        throw error;
      }
    },
  };
}

export const part = (element: WarResultPage, name: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`)!;
