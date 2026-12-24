import type { PropertyDeclarations } from 'lit';
import { loadFeature } from '../../base/features.js';
import { KanbanViewElement } from './kanban-view-element.js';
import type { KanbanDataAdapter } from './data-types.js';
import type { WarKanban } from './war-kanban.js';

type DataFeature = typeof import('./features/data.js');

/** Where the board gets its data: from the app's properties or from an adapter. */
export class KanbanDataElement extends KanbanViewElement {
  static override properties: PropertyDeclarations = {
    dataAdapter: { attribute: false },
    adapterMode: { attribute: 'adapter-mode' },
  };

  /** Loads and saves the board; every call receives an `AbortSignal`. */
  declare dataAdapter: KanbanDataAdapter | undefined;
  /** `hybrid` keeps the app's `cards` on screen, as a cache, while the adapter loads. */
  declare adapterMode: 'hybrid' | undefined;

  /** Draws the board again; with a data adapter it also loads everything again. */
  refresh(): void {
    if (this.dataAdapter)
      void loadFeature<DataFeature>(this, 'data').then((module) =>
        module?.handleRefresh(this as unknown as WarKanban),
      );
    this.requestUpdate();
  }
}
