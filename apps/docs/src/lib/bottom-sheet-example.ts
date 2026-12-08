import type { WarBottomSheet, WarBottomSheetAction } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Control, Example } from './examples.js';

const { source, example } = defineElementExample({
  tag: 'war-bottom-sheet',
  names: {
    html: 'war-bottom-sheet',
    react: 'WarBottomSheet',
    angular: 'war-bottom-sheet-angular',
    vue: 'WarBottomSheet',
    blazor: 'WarBottomSheet',
  },
});

export type Sheet = WarBottomSheet;
export type { WarBottomSheetAction };

const EVENTS = [
  'war-open-change',
  'war-opening',
  'war-after-open',
  'war-closing',
  'war-after-close',
  'war-dismiss-attempt',
  'war-snap-change',
  'war-snap-settle',
  'war-drag-start',
  'war-drag-end',
  'war-geometry-change',
  'war-scroll-boundary',
  'war-anchor-lost',
  'war-action',
  'war-retry',
  'war-expire',
  'war-panel-change',
  'war-config-error',
] as const;

export interface Kit {
  doc: Document;
  sheet: Sheet;
  stage: HTMLElement;
  log: (line: string) => void;
  el<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    attributes?: Record<string, string>,
    ...children: (Node | string)[]
  ): HTMLElementTagNameMap[K];
  button(label: string, run: () => unknown): HTMLButtonElement;
  p(text: string): HTMLParagraphElement;
  field(label: string, attributes?: Record<string, string>): HTMLLabelElement;
  rows(count: number, prefix?: string): HTMLElement[];
  /** Removed together with the demo. */
  listen(target: EventTarget, type: string, run: (event: Event) => void): void;
}

type Action = readonly [string, (sheet: Sheet, kit: Kit) => unknown];

export interface BottomSheetDemo {
  id: string;
  title: string;
  expected: string;
  /** Assigned to the element; primitives also appear in the sources. */
  props?: Partial<Record<keyof Sheet, unknown>>;
  /** A control is named after the property it sets. */
  controls?: readonly Control[];
  body?: (kit: Kit) => (Node | string)[];
  outside?: readonly Action[];
  inside?: readonly Action[];
  setup?: (sheet: Sheet, kit: Kit) => void;
  /** A modal over the whole page instead of one scoped to the demo box. */
  page?: boolean;
  /** Extra source files shown in the framework tabs. */
  files?: Example['files'];
}

const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

export function bottomSheetDemo(demo: BottomSheetDemo): Example {
  const props = Object.entries(demo.props ?? {});
  const attributes: Attribute[] = props.flatMap(([name, value]) =>
    typeof value === 'string' || typeof value === 'number'
      ? [[kebab(name), String(value)] as const]
      : value === true
        ? [[kebab(name), true] as const]
        : value === false
          ? [[kebab(name), 'false'] as const]
          : [],
  );
  const built = example(
    {
      featureId: demo.id,
      title: demo.title,
      description: `${demo.title} with war-bottom-sheet.`,
      expectedBehavior: demo.expected,
      controls: demo.controls ?? [],
      render(target, values) {
        const doc = target.ownerDocument;
        const el: Kit['el'] = (tag, attrs = {}, ...children) => {
          const node = doc.createElement(tag);
          for (const [name, value] of Object.entries(attrs))
            node.setAttribute(name, value);
          node.append(...children);
          return node;
        };
        const output = el('pre', {
          role: 'log',
          'aria-label': 'Event log',
          style:
            'max-block-size:8rem;overflow:auto;white-space:pre-wrap;margin:0',
        });
        const sheet = doc.createElement('war-bottom-sheet') as Sheet;
        const stage = el('div', {
          'data-stage': '',
          style:
            'position:relative;overflow:hidden;min-block-size:30rem;display:flex;flex-direction:column;gap:0.5rem;padding:0.75rem;border:1px solid color-mix(in srgb, currentColor 25%, transparent);border-radius:0.5rem',
        });
        const log = (line: string) => {
          output.textContent = `${line}\n${output.textContent}`.slice(0, 2000);
        };
        const button: Kit['button'] = (label, run) => {
          const node = el('button', { type: 'button' }, label);
          node.addEventListener('click', () => void run());
          return node;
        };
        const kit: Kit = {
          doc,
          sheet,
          stage,
          log,
          el,
          button,
          p: (text) => el('p', {}, text),
          field: (label, attrs = {}) =>
            el(
              'label',
              { style: 'display:grid;margin-block-end:0.5rem' },
              label,
              el('input', attrs),
            ),
          rows: (count, prefix = 'Item') =>
            Array.from({ length: count }, (_, index) =>
              el(
                'div',
                { style: 'padding-block:0.5rem', id: `${prefix}-${index + 1}` },
                `${prefix} ${index + 1}`,
              ),
            ),
          listen(node, type, run) {
            const handler = (event: Event) => {
              if (!stage.isConnected) node.removeEventListener(type, handler);
              else run(event);
            };
            node.addEventListener(type, handler);
          },
        };
        sheet.contained = !demo.page;
        sheet.heading = demo.title;
        Object.assign(sheet, Object.fromEntries(props));
        Object.assign(sheet, values);
        for (const type of EVENTS)
          sheet.addEventListener(type, (event) => {
            if (event.target !== sheet) return;
            const detail = { ...(event as CustomEvent).detail };
            delete detail.waitUntil;
            delete detail.detents;
            log(`${type.slice(4)} ${JSON.stringify(detail)}`);
          });
        sheet.append(...(demo.body?.(kit) ?? [kit.p(demo.expected)]));
        if (demo.inside)
          sheet.append(
            el(
              'div',
              { style: 'display:flex;flex-wrap:wrap;gap:0.5rem' },
              ...demo.inside.map(([label, run]) =>
                button(label, () => run(sheet, kit)),
              ),
            ),
          );
        const bar = el(
          'div',
          { style: 'display:flex;flex-wrap:wrap;gap:0.5rem' },
          button('Open sheet', () => sheet.openSheet()),
          ...(demo.outside ?? []).map(([label, run]) =>
            button(label, () => run(sheet, kit)),
          ),
        );
        stage.append(bar, output, sheet);
        target.append(stage);
        demo.setup?.(sheet, kit);
      },
    },
    (frame) => source(frame, 'Sheet content', attributes),
  );
  return demo.files ? { ...built, files: demo.files } : built;
}
