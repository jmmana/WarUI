import type { WarTimeline, WarTimelineEvent } from '@warlockcode/warui';
import { defineViz, type VizContext, type VizDemo } from './viz-example.js';

export { check, choice } from './viz-example.js';

export const entry = '@warlockcode/warui/components/timeline/war-timeline';

export const releases: WarTimelineEvent[] = [
  {
    id: 'plan',
    title: 'Planning',
    start: '2026-01-05',
    end: '2026-01-30',
    type: 'plan',
    group: 'Product',
    description: 'Scope and estimates.',
    meta: { Owner: 'Ana', Points: 34 },
  },
  {
    id: 'design',
    title: 'Design review',
    start: '2026-02-09',
    type: 'review',
    group: 'Design',
    description: 'Screens approved.',
  },
  {
    id: 'build',
    title: 'Build',
    start: '2026-02-16',
    end: '2026-04-10',
    type: 'work',
    group: 'Engineering',
    description: 'Implementation and tests.',
    progress: 60,
  },
  {
    id: 'beta',
    title: 'Beta',
    start: '2026-04-20',
    type: 'release',
    group: 'Product',
    milestone: true,
    description: 'First external users.',
  },
  {
    id: 'launch',
    title: 'Launch',
    start: '2026-05-18',
    type: 'release',
    group: 'Product',
    deadline: true,
    description: 'General availability.',
  },
];

export const timeline = defineViz<WarTimeline>({
  tag: 'war-timeline',
  name: 'WarTimeline',
  blazorJson: [
    'events',
    'types',
    'typeStyles',
    'groups',
    'dateFormat',
    'presets',
    'range',
    'keymap',
    'selection',
    'menuActions',
    'links',
    'compare',
    'bands',
    'reminders',
    'palette',
    'messages',
  ],
  events: ['war-select', 'war-action', 'war-range-select'],
  load: () => import('@warlockcode/warui/components/timeline/war-timeline'),
  defaults: { events: releases, now: '2026-03-15' },
});

export type Context = VizContext<WarTimeline>;
export type Demo = VizDemo<WarTimeline>;

export const scaled = {
  orientation: 'horizontal' as const,
  spacing: 'proportional' as const,
  dayWidth: 5,
};

export const nodes = (element: WarTimeline, selector: string) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];

export const card = (element: WarTimeline, id: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(`[data-id="${id}"]`)!;

export const press = (
  element: WarTimeline,
  id: string,
  key: string,
  init: KeyboardEventInit = {},
) =>
  card(element, id).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );

/** A panel that shows `read()` now, after changes and on the given events. */
export function watch(
  { element, panel }: Context,
  label: string,
  read: () => unknown,
  events: readonly string[] = [],
): () => void {
  const out = panel(label);
  const update = () => {
    out.textContent = String(read());
  };
  for (const name of ['war-change', 'war-select', 'war-zoom-change', ...events])
    element.addEventListener(
      name,
      () => void element.updateComplete.then(update),
    );
  void element.updateComplete.then(update);
  return update;
}

/** Writes the detail of events in a panel. */
export function report({ element, panel }: Context, ...names: string[]) {
  const out = panel('Events');
  out.textContent = 'waiting';
  const lines: string[] = [];
  for (const name of names)
    element.addEventListener(name, (event) => {
      lines.push(
        `${name} ${JSON.stringify((event as CustomEvent).detail, (key, value: unknown) => (key === 'events' ? undefined : value))}`,
      );
      out.textContent = lines.slice(-3).join('\n');
    });
}

export const titles = (element: WarTimeline) =>
  element.items.map((item) => item.title).join(', ');
