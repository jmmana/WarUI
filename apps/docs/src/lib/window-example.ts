import type { WarWindow } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Control, Example } from './examples.js';

const { source, example } = defineElementExample({
  tag: 'war-window',
  names: {
    html: 'war-window',
    react: 'WarWindow',
    angular: 'war-window-angular',
    vue: 'WarWindow',
    blazor: 'WarWindow',
  },
});

export type WindowProps = Partial<WarWindow> & { content?: string };

export interface WindowDemoContext {
  /** The first window. */
  win: WarWindow;
  /** Every window the demo created, in order. */
  wins: WarWindow[];
  stage: HTMLElement;
  log: (line: string) => void;
  /** Adds one more window to the stage. */
  add: (props: WindowProps) => WarWindow;
  button: (label: string, run: () => unknown) => HTMLButtonElement;
  values: Readonly<Record<string, string | boolean | number>>;
}

export interface WindowDemo {
  id: string;
  title: string;
  description: string;
  expected: string;
  /** Attributes shown in the source tabs. */
  attributes?: readonly Attribute[];
  controls?: readonly Control[];
  /** One entry per window; default is a single window. */
  windows?: readonly WindowProps[];
  /** Window events written to the log. */
  events?: readonly string[];
  setup?: (context: WindowDemoContext) => unknown;
}

export function windowDemo(demo: WindowDemo): Example {
  const attributes = demo.attributes ?? [];
  return example(
    {
      featureId: demo.id,
      title: demo.title,
      description: demo.description,
      expectedBehavior: demo.expected,
      controls: demo.controls ?? [],
      async render(target, values) {
        const { windows } = await import('@warlockcode/warui');
        const doc = target.ownerDocument;
        const bar = doc.createElement('div');
        bar.style.cssText =
          'display:flex;flex-wrap:wrap;gap:0.5rem;margin-block-end:0.5rem';
        const stage = doc.createElement('div');
        stage.dataset.stage = '';
        stage.style.cssText =
          'position:relative;block-size:26rem;overflow:hidden;isolation:isolate;border:1px dashed';
        const output = doc.createElement('pre');
        output.setAttribute('role', 'log');
        output.setAttribute('aria-label', 'Event log');
        output.style.cssText = 'max-block-size:8rem;overflow:auto';
        const log = (line: string) => {
          output.textContent += `${line}\n`;
        };
        const button = (label: string, run: () => unknown) => {
          const element = doc.createElement('button');
          element.type = 'button';
          element.textContent = label;
          element.addEventListener('click', () => void run());
          bar.append(element);
          return element;
        };
        const wins: WarWindow[] = [];
        const add = (props: WindowProps) => {
          const { content, ...rest } = props;
          const win = doc.createElement('war-window');
          Object.assign(win, {
            boundary: 'parent',
            open: true,
            heading: demo.title,
            width: '260',
            height: '180',
            ...rest,
          });
          win.innerHTML = content ?? `<p>${demo.expected}</p>`;
          for (const type of demo.events ?? [])
            win.addEventListener(type, (event) => {
              const detail = { ...(event as CustomEvent).detail };
              for (const key of ['originalEvent', 'source', 'from', 'to'])
                delete detail[key];
              log(
                `${win.id || win.heading}: ${type.slice(4)} ${JSON.stringify(detail)}`,
              );
            });
          wins.push(win);
          stage.append(win);
          return win;
        };
        const root = doc.createElement('div');
        root.style.cssText = 'inline-size:min(44rem,80vw);max-inline-size:100%';
        root.append(bar, stage, output);
        target.append(root);
        for (const props of demo.windows ?? [{}]) add(props);
        const win = wins[0]!;
        button('Open', () => {
          for (const item of wins) void item.show('user');
        });
        button('Tile', () => windows.tile(wins));
        await demo.setup?.({ win, wins, stage, log, add, button, values });
      },
    },
    (frame) => source(frame, '<p>Window content</p>', attributes),
  );
}
