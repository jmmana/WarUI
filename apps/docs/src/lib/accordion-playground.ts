import type { WarAccordion } from '@warlockcode/warui';

export const playgroundEvents = [
  'before-expand',
  'item-expand',
  'before-collapse',
  'item-collapse',
  'expanded-change',
  'item-focus',
  'refresh',
  'error',
] as const;
export const playgroundMethods = [
  'open',
  'close',
  'toggle',
  'expandAll',
  'collapseAll',
  'focusItem',
  'getState',
  'setState',
  'refresh',
] as const;
export type PlaygroundMethod = (typeof playgroundMethods)[number];

export interface PlaygroundEntry {
  event: string;
  detail: string;
}
export const TIMELINE_CAP = 1000;

/** Offline playground controller: records events, runs methods, exports a replay snippet. All local. */
export class AccordionPlayground {
  readonly entries: PlaygroundEntry[] = [];
  readonly calls: string[] = [];
  readonly filters = new Set<string>(playgroundEvents);
  paused = false;
  #initial: string[];
  #cleanups: Array<() => void> = [];

  constructor(readonly accordion: WarAccordion) {
    this.#initial = accordion.getExpanded();
    for (const name of playgroundEvents) {
      const listener = (event: Event) => {
        if (this.paused) return;
        const { detail } = event as CustomEvent<Record<string, unknown>>;
        this.entries.push({ event: name, detail: JSON.stringify(detail) });
        if (this.entries.length > TIMELINE_CAP) this.entries.shift();
      };
      accordion.addEventListener(`war-${name}`, listener);
      this.#cleanups.push(() =>
        accordion.removeEventListener(`war-${name}`, listener),
      );
    }
  }

  /** Parses a comma separated argument string; returns an error message for invalid input. */
  parseArgs(method: PlaygroundMethod, raw: string): unknown[] | string {
    const parts = raw
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    switch (method) {
      case 'open':
      case 'close':
      case 'toggle':
        return parts.length === 1 ? parts : 'Expected one item value.';
      case 'focusItem':
        return parts.length === 1
          ? [Number.isNaN(Number(parts[0])) ? parts[0] : Number(parts[0])]
          : 'Expected one item value or index.';
      case 'setState':
        return [parts];
      default:
        return parts.length === 0 ? [] : 'This method takes no arguments.';
    }
  }

  async run(method: PlaygroundMethod, raw: string): Promise<string> {
    const args = this.parseArgs(method, raw);
    if (typeof args === 'string') return args;
    const target = this.accordion as unknown as Record<
      string,
      (...values: unknown[]) => unknown
    >;
    const result = await target[method]!(...args);
    this.calls.push(
      `${method}(${args.map((arg) => JSON.stringify(arg)).join(', ')})`,
    );
    return JSON.stringify(result ?? null);
  }

  visible(): PlaygroundEntry[] {
    return this.entries.filter((entry) => this.filters.has(entry.event));
  }

  state(): string {
    return JSON.stringify(this.accordion.getState());
  }

  snippet(): string {
    const items = this.accordion.getItems().map((item) => ({
      value: item.value,
      header: item.header,
    }));
    return [
      "const accordion = document.createElement('war-accordion-list');",
      `accordion.items = ${JSON.stringify(items)};`,
      'document.body.append(accordion);',
      ...this.calls.map((call) => `await accordion.${call};`),
    ].join('\n');
  }

  reset(): void {
    this.entries.length = 0;
    this.calls.length = 0;
    this.accordion.setState(this.#initial, { silent: true });
  }

  dispose(): void {
    for (const cleanup of this.#cleanups) cleanup();
  }
}
