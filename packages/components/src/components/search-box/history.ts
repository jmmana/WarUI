/** Query history helpers: persistent recent searches and shell-style stepping. */

function storage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/** Recent searches kept in localStorage; nothing leaves the browser. */
export class RecentStore {
  constructor(
    private readonly key: string,
    private readonly limit: number,
  ) {}

  list(): string[] {
    try {
      const raw: unknown = JSON.parse(
        storage()?.getItem(`war-search:${this.key}`) ?? '[]',
      );
      return Array.isArray(raw)
        ? raw.filter((item): item is string => typeof item === 'string')
        : [];
    } catch {
      return [];
    }
  }

  private save(items: string[]): void {
    try {
      storage()?.setItem(
        `war-search:${this.key}`,
        JSON.stringify(items.slice(0, this.limit)),
      );
    } catch {
      // Storage is optional: private mode or quota errors keep the box working.
    }
  }

  add(query: string): void {
    const clean = query.trim();
    if (clean)
      this.save([clean, ...this.list().filter((item) => item !== clean)]);
  }

  remove(query: string): void {
    this.save(this.list().filter((item) => item !== query));
  }

  clear(): void {
    this.save([]);
  }
}

/** Steps back and forward through submitted queries with the arrow keys. */
export class QueryHistory {
  private items: string[] = [];
  private cursor = -1;
  private draft = '';

  push(query: string): void {
    if (query && this.items[this.items.length - 1] !== query)
      this.items.push(query);
    this.cursor = -1;
  }

  clear(): void {
    this.items = [];
    this.cursor = -1;
    this.draft = '';
  }

  /** Moves older (-1) or newer (+1); returns the query or undefined at the ends. */
  step(direction: -1 | 1, current: string): string | undefined {
    if (!this.items.length) return undefined;
    if (this.cursor === -1) {
      if (direction === 1) return undefined;
      this.draft = current;
      this.cursor = this.items.length;
    }
    const next = this.cursor + direction;
    if (next < 0) return undefined;
    if (next >= this.items.length) {
      this.cursor = -1;
      return this.draft;
    }
    this.cursor = next;
    const found = this.items[next];
    // The newest entry is usually what is already in the box: skip it so the
    // first press shows a visible change instead of looking broken.
    if (found === current && next + direction >= 0 && direction === -1)
      return this.step(direction, current);
    return found;
  }
}
