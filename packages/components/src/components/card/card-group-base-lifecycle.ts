import { watchTheme } from '../spinner/spinner-theme.js';
import {
  syncHostTheme,
  CARD_DENSITIES,
  type WarCardDensity,
  regionValue,
} from './card-theme.js';
import type { PropertyValues } from 'lit';
import { CardGroupApiBase } from './card-group-base-api.js';

const RECONCILE = [
  'selectionMode',
  'orientation',
  'exclusiveExpand',
  'expandedId',
  'controlled',
  'filter',
  'predicate',
  'filterMode',
  'sortBy',
  'comparator',
  'sortDirection',
  'stagger',
  'persistState',
  'storageKey',
  'loading',
  'items',
  'virtual',
  'dragGroup',
];

/** Holds the connect, disconnect, theme, density and update hooks of the card group. */
export class CardGroupLifecycleBase extends CardGroupApiBase {
  // Lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    this.unwatchTheme?.();
    this.unwatchTheme = watchTheme(this.ownerDocument, () => this.syncTheme());
    this.syncTheme();
    this.syncDensity();
    if (typeof ResizeObserver === 'function') {
      this.widthObserver = new ResizeObserver((entries) => {
        const width = entries[0]?.contentRect.width ?? this.clientWidth;
        if (Math.abs(width - this.inlineWidth) >= 1) this.inlineWidth = width;
      });
      this.widthObserver.observe(this);
    }
    this.inlineWidth = this.clientWidth;
    this.addEventListener('war-expand-change', this.onExpand);
    this.addEventListener('war-select-change', this.onSelect);
    this.addEventListener('war-drag-start', this.onDragStart);
    this.addEventListener('dragover', this.onDragOver);
    this.addEventListener('dragleave', this.onDragLeave);
    this.addEventListener('drop', this.onDrop);
    this.addEventListener('dragend', this.onDragEnd);
    this.addEventListener('keydown', this.onKeydown, true);
    this.force = true;
  }

  override disconnectedCallback(): void {
    this.widthObserver?.disconnect();
    this.widthObserver = undefined;
    this.unwatchTheme?.();
    this.unwatchTheme = undefined;
    this.removeEventListener('war-expand-change', this.onExpand);
    this.removeEventListener('war-select-change', this.onSelect);
    this.removeEventListener('war-drag-start', this.onDragStart);
    this.removeEventListener('dragover', this.onDragOver);
    this.removeEventListener('dragleave', this.onDragLeave);
    this.removeEventListener('drop', this.onDrop);
    this.removeEventListener('dragend', this.onDragEnd);
    this.removeEventListener('keydown', this.onKeydown, true);
    this.cancelPlay();
    this.resizer?.disconnect();
    this.resizer = undefined;
    super.disconnectedCallback();
  }

  /** Sets `data-war-theme` so that cards inside follow `theme`; no render work. */
  protected syncTheme(): void {
    this.themeApplied = syncHostTheme(this, this.theme, this.themeApplied);
  }

  /** Writes the density as the `data-war-density` region the cards inherit from. */
  protected syncDensity(): void {
    const density = (CARD_DENSITIES as readonly unknown[]).includes(
      this.density,
    )
      ? (this.density as WarCardDensity)
      : undefined;
    if (density) {
      this.setAttribute('data-war-density', regionValue(density));
      this.densityApplied = true;
    } else if (this.densityApplied) {
      this.removeAttribute('data-war-density');
      this.densityApplied = false;
    }
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('theme')) this.syncTheme();
    if (changed.has('density')) this.syncDensity();
    if (changed.has('expandedId')) {
      this.expandedId =
        typeof this.expandedId === 'string' ? this.expandedId : '';
      if (
        this.expandedId !== '' ||
        this.hasAttribute('expanded-id') ||
        this.hasUpdated
      )
        this.explicit = true;
    }
    if (changed.has('persistState') || changed.has('storageKey'))
      this.restored = false;
    if (changed.has('items') || changed.has('renderItem')) {
      this.cache.clear();
      this.sizes.clear();
    }
  }

  protected override updated(changed: PropertyValues): void {
    this.syncAria();
    const relevant = this.force || RECONCILE.some((name) => changed.has(name));
    this.force = false;
    if (this.gate.depth > 0 || this.composition.active) {
      if (relevant) this.dirty = true;
    } else if (relevant || this.dirty) {
      this.dirty = false;
      this.reconcile(changed);
    }
    if (this.virtual) this.measure();
    if (this.recover && this.isEmpty) {
      this.recover = false;
      this.focusRecovery();
    }
  }
}
