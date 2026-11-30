import type { HistoryStore } from './history-store.js';

export interface SectionItem<T = unknown> {
  /** Used for display and for de-duplication across sections. */
  text: string;
  value?: T;
  section: string;
}

export interface SectionContext {
  query: string;
  /** Names the place of the field (a page, a form) to pick context-scoped providers. */
  context?: string;
  signal: AbortSignal;
}

export interface SectionProvider<T = unknown> {
  id: string;
  label: string;
  /** Lower numbers come first. Default: the registration order. */
  priority?: number;
  /** Show on the empty query, while typing, or both. Default `'empty'`. */
  when?: 'empty' | 'typing' | 'always';
  /** Only active for these contexts. Default: all. */
  contexts?: readonly string[];
  limit?: number;
  items: (
    ctx: SectionContext,
  ) => readonly SectionItem<T>[] | Promise<readonly SectionItem<T>[]>;
  /** Milliseconds a provider result stays cached per query and context. `0`: no cache. */
  cacheMs?: number;
}

export interface Section<T = unknown> {
  id: string;
  label: string;
  items: SectionItem<T>[];
}

export interface ComposerConfig {
  /** Remove an item from lower-priority sections when a higher one already has it. Default true. */
  dedupe?: boolean;
  /** Maximum items over all sections. */
  totalLimit?: number;
  now?: () => number;
  onAnnounce?: (message: string) => void;
  /** A provider failed; the other sections still show. */
  onProviderError?: (detail: { id: string; error: unknown }) => void;
}

/** Built-in provider for recents: matches what is typed. */
export function recentsProvider(
  store: HistoryStore,
  label = 'Recent',
  limit = 5,
): SectionProvider {
  return {
    id: 'recent',
    label,
    when: 'always',
    limit,
    items: ({ query }) =>
      store
        .recents(query)
        .map((e) => ({ text: e.text, section: 'recent', value: e.data })),
  };
}

/** Built-in provider for pins. */
export function pinnedProvider(
  store: HistoryStore,
  label = 'Pinned',
  limit = 5,
): SectionProvider {
  return {
    id: 'pinned',
    label,
    when: 'empty',
    limit,
    items: () =>
      store
        .pinned()
        .map((e) => ({ text: e.text, section: 'pinned', value: e.data })),
  };
}

/**
 * Builds the sections shown for an input from several providers (recent, pinned, popular,
 * contextual): ordering, per-section limits, de-duplication across sections, caching of async
 * providers and isolation of provider failures.
 */
export class SectionComposer {
  private providers: SectionProvider[] = [];
  private readonly cache = new Map<
    string,
    { at: number; items: readonly SectionItem[] }
  >();
  private controller: AbortController | undefined;
  private runId = 0;

  constructor(private readonly config: ComposerConfig = {}) {}

  register(provider: SectionProvider): this {
    this.providers = [
      ...this.providers.filter((p) => p.id !== provider.id),
      provider,
    ];
    return this;
  }

  unregister(id: string): void {
    this.providers = this.providers.filter((p) => p.id !== id);
  }

  clearCache(): void {
    this.cache.clear();
  }

  /** Cancels the running composition. */
  cancel(): void {
    this.controller?.abort();
    this.runId++;
  }

  /** Composes the sections for a query. A newer call supersedes an older one (returns `null`). */
  async compose(query: string, context?: string): Promise<Section[] | null> {
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    const id = ++this.runId;
    const typing = query.trim() !== '';
    const active = this.providers
      .map((provider, index) => ({ provider, index }))
      .filter(({ provider }) => {
        const when = provider.when ?? 'empty';
        if (when === 'empty' && typing) return false;
        if (when === 'typing' && !typing) return false;
        return (
          !provider.contexts ||
          (context !== undefined && provider.contexts.includes(context))
        );
      })
      .sort(
        (a, b) =>
          (a.provider.priority ?? a.index) - (b.provider.priority ?? b.index) ||
          a.index - b.index,
      );
    const results = await Promise.all(
      active.map(({ provider }) =>
        this.load(provider, {
          query,
          signal: controller.signal,
          ...(context !== undefined ? { context } : {}),
        }),
      ),
    );
    if (id !== this.runId || controller.signal.aborted) return null;
    const seen = new Set<string>();
    let remaining = this.config.totalLimit ?? Number.POSITIVE_INFINITY;
    const sections: Section[] = [];
    active.forEach(({ provider }, i) => {
      let items = [...(results[i] ?? [])];
      if (this.config.dedupe !== false) {
        items = items.filter((item) => {
          const key = item.text.toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      }
      items = items.slice(
        0,
        Math.min(provider.limit ?? items.length, remaining),
      );
      remaining -= items.length;
      if (items.length > 0) {
        sections.push({
          id: provider.id,
          label: provider.label,
          items: items.map((it) => ({ ...it, section: provider.id })),
        });
      }
    });
    const total = sections.reduce((n, s) => n + s.items.length, 0);
    if (total > 0)
      this.config.onAnnounce?.(
        `${total} ${total === 1 ? 'suggestion' : 'suggestions'} in ${sections.length} ${sections.length === 1 ? 'section' : 'sections'}`,
      );
    return sections;
  }

  private async load(
    provider: SectionProvider,
    ctx: SectionContext,
  ): Promise<readonly SectionItem[]> {
    const ttl = provider.cacheMs ?? 0;
    const key = `${provider.id}\u0000${ctx.context ?? ''}\u0000${ctx.query.trim().toLowerCase()}`;
    const now = (this.config.now ?? Date.now)();
    if (ttl > 0) {
      const hit = this.cache.get(key);
      if (hit && now - hit.at < ttl) return hit.items;
    }
    try {
      const items = await provider.items(ctx);
      if (ttl > 0 && !ctx.signal.aborted)
        this.cache.set(key, { at: now, items });
      return items;
    } catch (error) {
      if (!ctx.signal.aborted)
        this.config.onProviderError?.({ id: provider.id, error });
      return [];
    }
  }
}
