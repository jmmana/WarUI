import type { PropertyDeclarations } from 'lit';
import { CardGroupBehaviorPropertiesBase } from './card-group-base-behavior-properties.js';

/** Declares the column, virtual list, item, drag and drop, persistence and status properties of the card group. */
export class CardGroupLayoutPropertiesBase extends CardGroupBehaviorPropertiesBase {
  static override properties: PropertyDeclarations = {
    columns: { type: Number, reflect: true },
    columnBreakpoints: { attribute: false },
    inlineWidth: { state: true },
    virtual: { type: Boolean, reflect: true },
    overscan: { type: Number },
    estimateSize: { type: Number, attribute: 'estimate-size' },
    virtualHeight: { attribute: 'virtual-height' },
    items: { attribute: false },
    renderItem: { attribute: false },
    dragGroup: { attribute: 'drag-group', reflect: true },
    acceptDrop: { attribute: false },
    persistState: { type: Boolean, attribute: 'persist-state' },
    storageKey: { attribute: 'storage-key' },
    storage: { attribute: false },
    loading: { type: Boolean, reflect: true },
    emptyLabel: { attribute: 'empty-label' },
    announcement: { state: true },
    isEmpty: { state: true },
    scrollOffset: { state: true },
  };

  /** Columns of the grid layout; 1 keeps the flow layout. */
  declare columns: number;

  /** Responsive columns: the last entry whose `minWidth` (px, of the group) fits wins over `columns`. */
  declare columnBreakpoints: Array<{ minWidth: number; columns: number }>;

  declare protected inlineWidth: number;

  declare virtual: boolean;

  declare overscan: number;

  declare estimateSize: number;

  declare virtualHeight: string;

  declare items: unknown[];

  declare renderItem: ((item: unknown, index: number) => unknown) | undefined;

  declare dragGroup: string;

  declare acceptDrop:
    ((card: HTMLElement, source: HTMLElement) => boolean) | undefined;

  declare persistState: boolean;

  declare storageKey: string;

  declare storage:
    | {
        getItem(key: string): string | null;
        setItem(key: string, value: string): void;
        removeItem(key: string): void;
      }
    | undefined;

  declare loading: boolean;

  declare emptyLabel: string;

  declare protected announcement: string;

  declare protected isEmpty: boolean;

  declare protected scrollOffset: number;

  constructor() {
    super();
    this.columns = 1;
    this.columnBreakpoints = [];
    this.inlineWidth = 0;
    this.virtual = false;
    this.overscan = 3;
    this.estimateSize = 120;
    this.virtualHeight = '480px';
    this.items = [];
    this.renderItem = undefined;
    this.dragGroup = '';
    this.acceptDrop = undefined;
    this.persistState = false;
    this.storageKey = '';
    this.storage = undefined;
    this.loading = false;
    this.emptyLabel = '';
    this.announcement = '';
    this.isEmpty = false;
    this.scrollOffset = 0;
  }
}
