import type { WarPopoverItem } from './war-popover.js';

/** What a popover shows, whatever shape the data arrived in. */
export interface PopoverModel {
  heading: string;
  content: string;
  items: WarPopoverItem[];
}

export interface PopoverAdapter<T = unknown> {
  toModel(source: T): PopoverModel;
  fromModel(model: PopoverModel): T;
}

/** Creates a reusable adapter from two functions. */
export function createPopoverAdapter<T>(
  toModel: (source: T) => PopoverModel,
  fromModel: (model: PopoverModel) => T,
): PopoverAdapter<T> {
  return { toModel, fromModel };
}

const text = (value: unknown): string =>
  typeof value === 'string'
    ? value
    : typeof value === 'number' || typeof value === 'boolean'
      ? String(value)
      : '';

/** `{ heading, content, items }` as it is. */
const model: PopoverAdapter<PopoverModel> = {
  toModel: (s) => ({
    heading: text(s?.heading),
    content: text(s?.content),
    items: [...(s?.items ?? [])],
  }),
  fromModel: (m) => ({ ...m, items: [...m.items] }),
};

/** Flat rows: `[{ id, name, note }]`, the first row heads the popover. */
const flat: PopoverAdapter<{ id: string; name: string; note?: string }[]> = {
  toModel: (rows) => ({
    heading: text(rows?.[0]?.name),
    content: text(rows?.[0]?.note),
    items: (rows ?? [])
      .slice(1)
      .map((r) => ({ id: text(r.id), label: text(r.name) })),
  }),
  fromModel: (m) => [
    { id: 'head', name: m.heading, note: m.content },
    ...m.items.map((i) => ({ id: i.id, name: i.label })),
  ],
};

/** An API response: `{ data: { title, body, links: [{ key, text }] } }`. */
const api: PopoverAdapter<{
  data: {
    title?: string;
    body?: string;
    links?: { key: string; text: string }[];
  };
}> = {
  toModel: (r) => ({
    heading: text(r?.data?.title),
    content: text(r?.data?.body),
    items: (r?.data?.links ?? []).map((l) => ({ id: l.key, label: l.text })),
  }),
  fromModel: (m) => ({
    data: {
      title: m.heading,
      body: m.content,
      links: m.items.map((i) => ({ key: i.id, text: i.label })),
    },
  }),
};

/** Nested object: `{ title, sections: { [id]: label } }`. */
const nested: PopoverAdapter<{
  title: string;
  sections: Record<string, string>;
}> = {
  toModel: (o) => ({
    heading: text(o?.title),
    content: '',
    items: Object.entries(o?.sections ?? {}).map(([id, label]) => ({
      id,
      label: text(label),
    })),
  }),
  fromModel: (m) => ({
    title: m.heading,
    sections: Object.fromEntries(m.items.map((i) => [i.id, i.label])),
  }),
};

export const popoverAdapters = { model, flat, api, nested } as const;
export type PopoverAdapterName = keyof typeof popoverAdapters;
export type WarPopoverAdapterName = PopoverAdapterName;
export type WarPopoverAdapter<T = unknown> = PopoverAdapter<T>;
