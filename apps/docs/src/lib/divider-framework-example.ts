import {
  divider,
  dividerExample,
  dividerSource,
  readout,
  settled,
  stage,
  text,
} from './divider-example.js';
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
  content: string;
  attributes: (values: Values) => readonly Attribute[];
  sources?: Sources;
  configure?: (element: HTMLElement, values: Values) => void | Promise<void>;
  run?: (element: HTMLElement, values: Values) => string;
  interact?: (element: HTMLElement) => void;
  extra?: (doc: Document, values: Values) => HTMLElement;
  extraDirection?: 'row' | 'column';
}

/** A shared live harness for native elements and all four generated wrappers. */
export function dividerFrameworkExample(config: Config): Example {
  return dividerExample(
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
        const element = divider(doc, config.content, config.attributes(values));
        const status = readout(doc, 'Framework state', ['Ready']);
        const events = readout(doc, 'Events', ['(none)']);
        const seen: string[] = [];
        for (const name of [
          'war-divider-toggle',
          'war-divider-action',
          'war-divider-interaction',
          'war-resize',
        ]) {
          element.addEventListener(name, (event) => {
            seen.push(
              `${name}: ${JSON.stringify((event as CustomEvent).detail)}`,
            );
            events.textContent = `Events:\n${seen.slice(-5).join('\n')}`;
          });
        }
        const action = doc.createElement('button');
        action.type = 'button';
        action.textContent = 'Toggle state';
        action.addEventListener('click', () => {
          if (config.interact) config.interact(element);
          else (element as HTMLElement & { toggle?: () => boolean }).toggle?.();
          status.textContent = `Framework state:\n${config.run?.(element, values) ?? element.getAttribute('data-state') ?? 'Ready'}`;
        });
        const comparison = config.extra
          ? stage(
              doc,
              config.extraDirection ?? 'column',
              element,
              config.extra(doc, values),
            )
          : element;
        target.append(
          stage(
            doc,
            'column',
            text(doc, 'Parent / model state'),
            comparison,
            action,
            status,
            events,
          ),
        );
        await config.configure?.(element, values);
        await settled(element);
        status.textContent = `Framework state:\n${config.run?.(element, values) ?? element.getAttribute('data-state') ?? 'Ready'}`;
      },
    },
    (frame) => {
      const defaults = Object.fromEntries(
        config.controls.map((control) => [control.name, control.default]),
      );
      return (
        config.sources?.[frame] ??
        frameworkSource(frame, config.content, config.attributes(defaults))
      );
    },
  );
}

function frameworkSource(
  frame: Framework,
  content: string,
  attributes: readonly Attribute[],
): string {
  const markup = dividerSource(frame, content, attributes);
  switch (frame) {
    case 'html':
      return `<script type="module">\n  import '@warlockcode/warui/components/divider/war-divider';\n  document.querySelector('war-divider')?.addEventListener('war-divider-toggle', event => console.log(event.detail));\n</script>\n${markup}`;
    case 'react':
      return `import { WarDivider } from '@warlockcode/warui-react';\n\nfunction Example() {\n  return <WarDivider onDividerToggle={event => console.log(event.detail.expanded)}>${content}</WarDivider>;\n}`;
    case 'angular':
      return `import { WarDivider } from '@warlockcode/warui-angular';\n\n@Component({ imports: [WarDivider], template: \`<war-divider-angular (dividerToggle)=\\"onToggle($event)\\">${content}</war-divider-angular>\` })\nexport class Example { onToggle(event: CustomEvent<{ expanded: boolean }>) { console.log(event.detail.expanded); } }`;
    case 'vue':
      return `<WarDivider @divider-toggle=\"event => console.log(event.detail.expanded)\">${content}</WarDivider>`;
    case 'blazor':
      return `<WarDivider OnDividerToggle=\"OnToggle\">${content}</WarDivider>\n\n@code {\n  private void OnToggle(WarDividerDividerToggleDetail event) => Console.WriteLine(event.Expanded);\n}`;
  }
}
