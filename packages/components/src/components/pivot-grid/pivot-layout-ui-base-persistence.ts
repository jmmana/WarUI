import type { WarPivotGridLayoutState, WarPivotGridLayoutSource, WarPivotGridArea, WarPivotGridLayoutResult } from './pivot-layout.js';
import type { WarPivotGridPersistenceAdapter } from './pivot-layout-options.js';
import { PivotLayoutTextBase } from './pivot-layout-ui-base-text.js';

/** Holds the layout saving, restoring and preset handling of the field list controller. */
export abstract class PivotLayoutPersistenceBase extends PivotLayoutTextBase {
  protected afterApplied(
    layout: WarPivotGridLayoutState,
    source: WarPivotGridLayoutSource,
  ): void {
    const mode = this.host.a11y?.announceLayoutChanges ?? 'brief';
    if (mode !== 'off') {
      clearTimeout(this.announceTimer);
      this.announceTimer = setTimeout(() => {
        const summary = this.describeLayout();
        this.announce(
          mode === 'verbose'
            ? this.t('layout.verbose', { source, summary })
            : this.t('layout.updated', { summary }),
        );
      }, 120);
    }
    const p = this.host.layoutPersistence;
    if (p?.enabled) {
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(
        () => void this.save(layout),
        p.debounceMs ?? 300,
      );
    }
  }


  // ------------------------------------------------------- persistence

  protected adapter(): WarPivotGridPersistenceAdapter {
    return (
      this.host.layoutPersistence?.adapter ?? {
        load: (k) => {
          const raw = globalThis.localStorage?.getItem(k);
          return raw ? (JSON.parse(raw) as unknown) : undefined;
        },
        save: (k, v) => globalThis.localStorage?.setItem(k, JSON.stringify(v)),
        clear: (k) => globalThis.localStorage?.removeItem(k),
      }
    );
  }


  protected key(): string {
    return this.host.layoutPersistence?.key ?? 'war-pivot-grid-layout';
  }


  async save(layout: WarPivotGridLayoutState): Promise<void> {
    const include = this.host.layoutPersistence?.include;
    const keep = (a: WarPivotGridArea) => !include || include.includes(a);
    await this.adapter().save(this.key(), {
      version: layout.version,
      layout: {
        version: layout.version,
        rows: keep('rows') ? layout.rows : [],
        columns: keep('columns') ? layout.columns : [],
        filters: keep('filters') ? layout.filters : [],
        values: keep('values') ? layout.values : [],
      },
    });
  }


  /** Loads the stored layout; the grid shows a loading state meanwhile. */
  async restore(): Promise<boolean> {
    if (!this.host.layoutPersistence?.enabled) return false;
    this.restoring = true;
    this.host.requestUpdate();
    try {
      const stored = (await this.adapter().load(this.key())) as
        { version?: number; layout?: WarPivotGridLayoutState } | undefined;
      if (!stored?.layout) return false;
      let layout: WarPivotGridLayoutState | undefined = stored.layout;
      if (stored.version !== this.model.applied.version) {
        layout = this.host.layoutPersistence.migrate?.(stored);
        if (!layout) {
          this.host.warn(
            `Stored layout has schema version ${String(stored.version)}; discarded`,
          );
          return false;
        }
      }
      this.model.setLayout(layout, { source: 'api' });
      this.host.dispatchEvent(
        new CustomEvent('war-layout-restored', {
          detail: { layout },
          bubbles: true,
          composed: true,
        }),
      );
      return true;
    } finally {
      this.restoring = false;
      this.host.requestUpdate();
    }
  }


  async clearPersisted(): Promise<void> {
    await this.adapter().clear(this.key());
  }


  // ------------------------------------------------------------- presets

  applyPreset(
    name: string,
    options: { strict?: boolean } = {},
  ): WarPivotGridLayoutResult {
    const preset = this.host.layoutPresets?.find((p) => p.name === name);
    if (!preset) return { ok: false, errors: [`Unknown preset "${name}"`] };
    const res = this.model.setLayout(preset.layout, {
      source: 'preset',
      ...options,
    });
    if (res.ok) {
      this.host.dispatchEvent(
        new CustomEvent('war-preset-applied', {
          detail: { name },
          bubbles: true,
          composed: true,
        }),
      );
    }
    return res;
  }
}
