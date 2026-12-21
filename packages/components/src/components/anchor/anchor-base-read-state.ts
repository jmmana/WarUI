import { loadFeature } from '../../base/features.js';
import { getAnchorHost } from './anchor-host.js';
import { AnchorBaseScrolling } from './anchor-base-scrolling.js';

type CopyFeature = typeof import('./features/copy.js');

/** Copying links, read tracking and events of the anchor. */
export abstract class AnchorBaseReadState extends AnchorBaseScrolling {
  /** Copies the address of a section. */
  async copy(id: string): Promise<boolean> {
    return (await loadFeature<CopyFeature>(this, 'copy'))!.handleLinkCopy(this as never, id);
  }

  /** Stays in the core because the public API reads applyMarkRead synchronously. @exception sync-public-contract */
  private applyMarkRead(id: string): void {
    const host = getAnchorHost(this);
    if (host.read.has(id)) return;
    host.read.add(id);
    if (host.persistKey)
      try {
        localStorage.setItem(
          `war-anchor:${host.persistKey}`,
          JSON.stringify([...host.read]),
        );
      } catch {
        /* storage disabled */
      }
    this.requestUpdate();
  }

  /** Restores the read sections saved under the persist key. @exception default-path */
  private applyRead(): void {
    const host = getAnchorHost(this);
    if (!host.persistKey) return;
    try {
      host.read = new Set(
        JSON.parse(
          localStorage.getItem(`war-anchor:${host.persistKey}`) ?? '[]',
        ) as string[],
      );
    } catch {
      host.read = new Set();
    }
  }

  /** Forgets which sections were read. @exception sync-public-contract */
  resetRead(): void {
    const host = getAnchorHost(this);
    host.read.clear();
    try {
      localStorage.removeItem(`war-anchor:${host.persistKey}`);
    } catch {
      /* storage disabled */
    }
    this.requestUpdate();
  }

  /** Logs and dispatches a war event, returning whether it was not canceled. @exception default-path */
  private emitValue(name: string, detail: unknown, cancelable = false): boolean {
    const host = getAnchorHost(this);
    this.eventLog.push({
      type: `war-${name}`,
      detail,
      at: host.clock?.() ?? Date.now(),
    });
    if (this.eventLog.length > 50) this.eventLog.shift();
    return this.emit(name, detail, { cancelable });
  }

  /** Stays in the core because the public API reads applyInteraction synchronously. @exception sync-public-contract */
  private applyInteraction(type: string, id: string): void {
    const host = getAnchorHost(this);
    host.stats.set(id, (host.stats.get(id) ?? 0) + 1);
    this.emitValue('interaction', { type, id });
  }
}
