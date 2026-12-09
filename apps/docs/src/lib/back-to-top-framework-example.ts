import { backToTopDemo, backToTopExample } from './back-to-top-example.js';
import type { Attribute } from './element-example.js';
import type { Control, Example, Framework } from './examples.js';

type Values = Readonly<Record<string, string | boolean | number>>;
type Sources = Partial<Record<Framework, string>>;

interface Config {
  featureId: string;
  title: string;
  description: string;
  apiName: string;
  controls: readonly Control[];
  attributes: (values: Values) => readonly Attribute[];
  sources?: Sources;
  run?: (values: Values) => string;
}

const sourceFor: Record<Framework, (attrs: string) => string> = {
  html: (attrs) =>
    `<script type="module">\n  import '@warlockcode/warui/components/back-to-top/war-back-to-top';\n  document.querySelector('war-back-to-top')?.addEventListener('war-scroll-end', event => console.log(event.detail));\n</script>\n<war-back-to-top${attrs}></war-back-to-top>`,
  react: (attrs) =>
    `import { WarBackToTop } from '@warlockcode/warui-react';\n\nfunction Example() {\n  return <WarBackToTop${attrs} onScrollEnd={event => console.log(event.detail)} />;\n}`,
  angular: (attrs) =>
    `import { WarBackToTop } from '@warlockcode/warui-angular';\n\n@Component({ imports: [WarBackToTop], template: \`<war-back-to-top-angular${attrs} (scrollEnd)="onScrollEnd($event)" />\` })\nexport class Example { onScrollEnd(event: CustomEvent) { console.log(event.detail); } }`,
  vue: (attrs) =>
    `<WarBackToTop${attrs} @scroll-end="event => console.log(event.detail)" />`,
  blazor: (attrs) =>
    `<WarBackToTop${attrs} OnScrollEnd="OnScrollEnd" />\n\n@code {\n  private void OnScrollEnd(System.Text.Json.JsonElement detail) => Console.WriteLine(detail.GetRawText());\n}`,
};

function serializedAttributes(
  frame: Framework,
  attributes: readonly Attribute[],
): string {
  return attributes
    .map(([name, value]) => {
      const prop = name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      if (frame === 'html')
        return value === true ? ` ${name}` : ` ${name}="${value}"`;
      if (frame === 'blazor')
        return ` ${prop[0]?.toUpperCase()}${prop.slice(1)}="${value === true ? 'true' : value}"`;
      if (frame === 'angular' && value === true) return ` [${prop}]="true"`;
      return value === true ? ` ${prop}` : ` ${prop}="${value}"`;
    })
    .join('');
}

/** Interactive native-element harness with idiomatic source for every wrapper. */
export function backToTopFrameworkExample(config: Config): Example {
  return backToTopExample(
    {
      featureId: config.featureId,
      title: config.title,
      description: config.description,
      expectedBehavior: config.description,
      controls: config.controls,
      api: [
        {
          kind: 'framework integration',
          name: config.apiName,
          description: config.description,
        },
      ],
      async render(target, values) {
        const doc = target.ownerDocument;
        const demo = backToTopDemo(doc, config.attributes(values));
        const output = doc.createElement('pre');
        output.setAttribute('aria-label', 'Framework state');
        output.textContent = `Framework state:\n${config.run?.(values) ?? 'Ready'}`;
        const events = doc.createElement('pre');
        events.setAttribute('aria-label', 'Framework events');
        events.textContent = 'Events:\n(none)';
        const received: string[] = [];
        for (const name of [
          'war-visibility-change',
          'war-scroll-to-top',
          'war-scroll-end',
          'war-interaction',
        ]) {
          demo.button.addEventListener(name, (event) => {
            received.push(
              `${name}: ${JSON.stringify((event as CustomEvent).detail)}`,
            );
            events.textContent = `Events:\n${received.slice(-4).join('\n')}`;
          });
        }
        const action = doc.createElement('button');
        action.type = 'button';
        action.textContent = 'Scroll to top';
        action.addEventListener('click', () => {
          void demo.button.scrollToTop();
        });
        const frameworkState = doc.createElement('p');
        frameworkState.textContent =
          'Parent state is driven by the wrapper event callback.';
        demo.root.append(frameworkState, action, output, events);
        target.append(demo.root);
        await (
          demo.button as HTMLElement & { updateComplete?: Promise<unknown> }
        ).updateComplete;
      },
    },
    (frame) => {
      if (config.sources?.[frame]) return config.sources[frame]!;
      const attrs = serializedAttributes(
        frame,
        config.attributes(
          Object.fromEntries(config.controls.map((c) => [c.name, c.default])),
        ),
      );
      return sourceFor[frame](attrs);
    },
  );
}

export function frameworkControl(
  name: string,
  label: string,
  defaultValue: string,
  values: readonly string[],
): Control {
  return {
    name,
    label,
    type: 'select',
    default: defaultValue,
    options: values.map((value) => ({ value, label: value })),
  };
}

export function frameworkCheck(
  name: string,
  label: string,
  defaultValue = false,
): Control {
  return { name, label, type: 'checkbox', default: defaultValue };
}
