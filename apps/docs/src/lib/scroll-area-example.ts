import type {
  WarScrollArea,
  WarScrollAreaScrollState,
} from '@warlockcode/warui';
import { defineViz, type VizContext, type VizDemo } from './viz-example.js';

export { check, choice } from './viz-example.js';

export const entry =
  '@warlockcode/warui/components/scroll-area/war-scroll-area';

const viz = defineViz<WarScrollArea>({
  tag: 'war-scroll-area',
  name: 'WarScrollArea',
  blazorJson: ['markers', 'keymap', 'messages'],
  events: [
    'war-reach-start',
    'war-reach-end',
    'war-load-more',
    'war-marker-click',
    'war-refresh',
  ],
  load: () =>
    import('@warlockcode/warui/components/scroll-area/war-scroll-area'),
});

export type Context = VizContext<WarScrollArea>;
type Demo = VizDemo<WarScrollArea> & {
  /** HTML placed inside the element; defaults to a list of rows. */
  content?: string;
};

export const rows = (count = 30, text = 'Activity') =>
  Array.from(
    { length: count },
    (_, i) =>
      `<div id="row-${i + 1}" style="padding:0.375rem 0.75rem">${text} ${i + 1}</div>`,
  ).join('');

export const cards = (count = 16) =>
  `<div style="display:flex;gap:0.5rem;padding:0.5rem">${Array.from(
    { length: count },
    (_, i) =>
      `<div style="flex:none;inline-size:7rem;block-size:5rem;border:1px solid;border-radius:0.5rem;display:grid;place-items:center">Card ${i + 1}</div>`,
  ).join('')}</div>`;

export const canvas = (width = 900, height = 600) =>
  `<div style="inline-size:${width}px;block-size:${height}px;background:repeating-conic-gradient(var(--war-color-primary) 0 25%, transparent 0 50%) 0 0 / 80px 80px;opacity:0.5"></div>`;

export const scroll = ({ content, setup, props, ...demo }: Demo) =>
  viz({
    markup: '<!-- your content -->',
    ...demo,
    props: {
      label: 'Demo content',
      height: 200,
      ...props,
    },
    async setup(context) {
      const { element, target } = context;
      element.style.inlineSize = 'min(100%, 24rem)';
      element.style.border = '1px solid var(--war-color-outline, currentColor)';
      element.innerHTML = content ?? rows();
      target.style.alignItems = 'start';
      await new Promise((resolve) => setTimeout(resolve, 0));
      element.recalculate();
      await setup?.(context);
    },
  });

/** A panel that shows `read(state)` now and after every scroll or change. */
export function watch(
  { element, panel }: Context,
  label: string,
  read: (state: WarScrollAreaScrollState) => string,
  events: readonly string[] = [],
): () => void {
  const out = panel(label);
  const update = () => {
    out.textContent = read(element.getScrollState());
  };
  for (const name of [
    'war-scroll',
    'war-scroll-end',
    'war-metrics-change',
    ...events,
  ])
    element.addEventListener(name, update);
  update();
  return update;
}

export const position = (s: WarScrollAreaScrollState) =>
  `top ${Math.round(s.top)} / ${s.maxTop}, left ${Math.round(s.left)} / ${s.maxLeft}`;

/** Writes the detail of an event in a panel. */
export function report({ element, panel }: Context, ...names: string[]): void {
  const out = panel('Events');
  out.textContent = 'waiting';
  const lines: string[] = [];
  for (const name of names)
    element.addEventListener(name, (event) => {
      const line = `${name} ${JSON.stringify((event as CustomEvent).detail)}`;
      if (lines.at(-1) !== line) lines.push(line);
      out.textContent = lines.slice(-3).join('\n');
    });
}

export const shadow = (element: WarScrollArea, part: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(`[part~="${part}"]`);
