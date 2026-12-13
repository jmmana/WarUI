export interface GridEventSpec {
  readonly name: string;
  readonly cancelable: boolean;
  readonly payload: readonly string[];
}

/** Single source of the event catalogue; adapter mappings are generated from it. */
export const gridEventCatalogue: readonly GridEventSpec[] = [
  { name: 'row-click', cancelable: false, payload: ['rowKey', 'rowIndex'] },
  {
    name: 'before-edit',
    cancelable: true,
    payload: ['rowKey', 'columnId', 'value'],
  },
  { name: 'sort-change', cancelable: false, payload: ['sortModel'] },
  { name: 'before-delete', cancelable: true, payload: ['rowKeys'] },
];

export type GridAdapterName = 'react' | 'vue' | 'angular' | 'blazor' | 'svelte';

const camel = (s: string) =>
  s.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
const pascal = (s: string) => camel(s).replace(/^\w/, (c) => c.toUpperCase());

/** Idiomatic event name per adapter. */
export function gridAdapterEventName(
  adapter: GridAdapterName,
  event: string,
): string {
  switch (adapter) {
    case 'react':
      return `on${pascal(event)}`;
    case 'vue':
      return event;
    case 'angular':
      return camel(event);
    case 'blazor':
      return `On${pascal(event)}`;
    case 'svelte':
      return `on:${event}`;
  }
}

/** Payload field names are the same everywhere; only C# casing differs. */
export function gridAdapterPayloadField(
  adapter: GridAdapterName,
  field: string,
): string {
  return adapter === 'blazor'
    ? field.replace(/^\w/, (c) => c.toUpperCase())
    : field;
}

export function gridEventMappingTable(
  adapters: readonly GridAdapterName[],
): Record<string, Record<string, string>> {
  return Object.fromEntries(
    gridEventCatalogue.map((e) => [
      e.name,
      Object.fromEntries(
        adapters.map((a) => [a, gridAdapterEventName(a, e.name)]),
      ),
    ]),
  );
}

/** Cancelable events: every adapter honours preventDefault via a shared helper. */
export function gridCancelable(event: string): boolean {
  return gridEventCatalogue.find((e) => e.name === event)?.cancelable ?? false;
}
