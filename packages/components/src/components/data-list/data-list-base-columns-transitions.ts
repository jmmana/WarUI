import { type PropertyValues } from 'lit';
import { DataListBaseAnnouncementsHelp } from './data-list-base-announcements-help.js';
import { applyItemAttributes,columns,layoutUpdated,layoutWillUpdate,persist,restoreLayoutState,runTransition,storage } from './data-list-columns-transitions.js';
import { getDataListHost } from './data-list-host.js';
import type { WarDataListLayoutName } from './types.js';

export class DataListBaseColumnsTransitions extends DataListBaseAnnouncementsHelp {
  private columns(): number { return columns(getDataListHost(this)); }

  private storage(): | { getItem(key: string): string | null; setItem(key: string, value: string): void; } | undefined { return storage(getDataListHost(this)); }

  private persist(): void { persist(getDataListHost(this)); }

  private restoreLayoutState(): void { restoreLayoutState(getDataListHost(this)); }

  private layoutWillUpdate(changes: PropertyValues): void { layoutWillUpdate(getDataListHost(this), changes); }

  private layoutUpdated(): void { layoutUpdated(getDataListHost(this)); }

  private runTransition(layout: WarDataListLayoutName): void { runTransition(getDataListHost(this), layout); }

  private applyItemAttributes(): void { applyItemAttributes(getDataListHost(this)); }
}
