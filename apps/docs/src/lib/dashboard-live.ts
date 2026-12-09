import type { DashboardItem, WarDashboardLayout } from '@warlockcode/warui';
import { choice, defineElementExample } from './element-example.js';

export type { DashboardItem, WarDashboardLayout };

export interface LiveContext {
  s: WarDashboardLayout;
  doc: Document;
  stage: HTMLElement;
  log(text: unknown): void;
  button(label: string, onClick: () => unknown): HTMLButtonElement;
  range(
    label: string,
    min: number,
    max: number,
    value: number,
    onInput: (value: number) => void,
  ): HTMLInputElement;
  select(
    label: string,
    options: readonly string[],
    value: string,
    onChange: (value: string) => void,
  ): HTMLSelectElement;
  toggle(
    label: string,
    value: boolean,
    onChange: (value: boolean) => void,
  ): HTMLInputElement;
  /** Sends a key to a panel, as a user would. */
  press(id: string, key: string, modifiers?: KeyboardEventInit): void;
  /** Logs every event of these types with a short detail. */
  watch(...types: string[]): void;
  theme: string;
}

export interface LiveSpec {
  items?: DashboardItem[];
  /** Attributes set on the element before it renders. */
  attributes?: Record<string, string>;
  setup?: (ctx: LiveContext) => unknown;
  /** Source shown under the markup. */
  code: string;
  width?: number;
}

export const sampleItems = (): DashboardItem[] => [
  {
    id: 'revenue',
    title: 'Revenue',
    content: 'Revenue panel',
    x: 0,
    y: 0,
    w: 4,
    h: 2,
  },
  {
    id: 'orders',
    title: 'Orders',
    content: 'Orders panel',
    x: 4,
    y: 0,
    w: 4,
    h: 2,
  },
  {
    id: 'traffic',
    title: 'Traffic',
    content: 'Traffic panel',
    x: 8,
    y: 0,
    w: 4,
    h: 2,
  },
  {
    id: 'alerts',
    title: 'Alerts',
    content: 'Alerts panel',
    x: 0,
    y: 2,
    w: 6,
    h: 2,
  },
  {
    id: 'users',
    title: 'Users',
    content: 'Users panel',
    x: 6,
    y: 2,
    w: 6,
    h: 2,
  },
];

const { source, example, create } = defineElementExample({
  tag: 'war-dashboard-layout',
  names: {
    html: 'war-dashboard-layout',
    react: 'WarDashboardLayout',
    angular: 'war-dashboard-layout-angular',
    vue: 'WarDashboardLayout',
    blazor: 'WarDashboardLayout',
  },
});

/** A live example that mounts the real element with a few controls and an event log. */
export function liveDashboard(
  featureId: string,
  title: string,
  description: string,
  spec: LiveSpec,
) {
  return example(
    {
      featureId,
      title,
      description,
      expectedBehavior: description,
      controls: [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
      async render(target, values) {
        if (values.theme === 'light' || values.theme === 'dark')
          target.setAttribute('data-war-theme', values.theme);
        else target.removeAttribute('data-war-theme');
        const doc = target.ownerDocument;
        const stage = doc.createElement('div');
        const bar = doc.createElement('div');
        const output = doc.createElement('output');
        output.setAttribute('data-log', '');
        const lines: string[] = [];
        const log = (text: unknown) => {
          lines.push(typeof text === 'string' ? text : JSON.stringify(text));
          output.textContent = lines.slice(-6).join('\n');
        };
        const s = create(
          doc,
          '',
          Object.entries(spec.attributes ?? {}),
        ) as WarDashboardLayout;
        s.label = title;
        s.containerWidth = spec.width ?? 960;
        s.items = spec.items ?? sampleItems();
        const field = (label: string, input: HTMLElement) => {
          const wrap = doc.createElement('label');
          wrap.append(`${label} `, input);
          bar.append(wrap);
        };
        const ctx: LiveContext = {
          s,
          doc,
          stage,
          log,
          theme: String(values.theme),
          button(label, onClick) {
            const node = doc.createElement('button');
            node.type = 'button';
            node.textContent = label;
            node.addEventListener('click', () => void onClick());
            bar.append(node);
            return node;
          },
          range(label, min, max, value, onInput) {
            const input = doc.createElement('input');
            input.type = 'range';
            input.min = String(min);
            input.max = String(max);
            input.value = String(value);
            input.addEventListener('input', () => onInput(Number(input.value)));
            field(label, input);
            return input;
          },
          select(label, options, value, onChange) {
            const input = doc.createElement('select');
            for (const option of options) {
              const o = doc.createElement('option');
              o.value = o.textContent = option;
              input.append(o);
            }
            input.value = value;
            input.addEventListener('change', () => onChange(input.value));
            field(label, input);
            return input;
          },
          toggle(label, value, onChange) {
            const input = doc.createElement('input');
            input.type = 'checkbox';
            input.checked = value;
            input.addEventListener('change', () => onChange(input.checked));
            field(label, input);
            return input;
          },
          press(id, key, modifiers = {}) {
            const tile = s.shadowRoot?.querySelector<HTMLElement>(
              `.tile[data-id="${id}"]`,
            );
            tile?.focus();
            tile?.dispatchEvent(
              new KeyboardEvent('keydown', {
                key,
                bubbles: true,
                ...modifiers,
              }),
            );
          },
          watch(...types) {
            for (const type of types)
              s.addEventListener(type, (event) =>
                log(
                  `${type} ${JSON.stringify((event as CustomEvent).detail, (key, v: unknown) => (key === 'layout' ? undefined : v))}`.slice(
                    0,
                    120,
                  ),
                ),
              );
          },
        };
        stage.append(bar, s);
        target.replaceChildren(stage, output);
        await spec.setup?.(ctx);
      },
    },
    (frame) => {
      const markup = source(frame, '', Object.entries(spec.attributes ?? {}));
      return `${markup}\n\n// el is the dashboard element\n${spec.code}`;
    },
  );
}
