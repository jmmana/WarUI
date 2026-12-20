import type { SwatchesHost } from './features.js';
import type { WarColorPickerColor } from './color.js';
import { type TemplateResult, nothing, html } from 'lit';
import { type Entry, collectionsOf, adapterOf, SCHEMA, keyOf } from './war-color-picker-swatches-recents.js';
import { rec, strOf, num, colorKey, cssHex } from './war-color-picker-swatches-internals.js';
import { shown, viewOf } from './war-color-picker-swatches-appearance.js';
import { isNoColor } from './war-color-picker-swatches-grid.js';
import { focusSwatch } from './war-color-picker-swatches-select.js';

/** Custom swatches: the prop is the initial list; later edits stay in memory. */
export function customsOf(host: SwatchesHost): Entry[] {
  const c = collectionsOf(host);
  const prop = rec(host).customSwatches;
  if (prop !== c.customProp || !c.customInit) {
    c.customInit = true;
    c.customProp = prop;
    c.custom = [...((prop as Entry[] | undefined) ?? [])];
    void loadCustom(host);
  }
  return c.custom;
}

/** Loads stored custom swatches once and merges them with the prop (customMergeStrategy). */
async function loadCustom(host: SwatchesHost): Promise<void> {
  const adapter = adapterOf(host, 'customStorage');
  if (!adapter) return;
  const key = shown(rec(host).customStorageKey, 'war-color-picker:custom');
  try {
    let payload = (await adapter.load(key)) as
      { version?: number; swatches?: unknown } | undefined;
    if (!payload) return;
    if (payload.version !== SCHEMA) {
      const migrate = rec(host).migrateStorage as
        ((p: unknown) => typeof payload) | undefined;
      if (!migrate) throw new Error('Unsupported stored schema');
      payload = migrate(payload);
    }
    const stored = (
      Array.isArray(payload?.swatches) ? payload.swatches : []
    ).filter((e): e is string => {
      const ok = typeof e === 'string' && Boolean(host.parseAny(e));
      if (!ok)
        host.warn('A stored custom swatch with an invalid color was dropped.');
      return ok;
    });
    const c = collectionsOf(host);
    const strategy = strOf(rec(host).customMergeStrategy, 'replace');
    c.custom =
      strategy === 'prepend'
        ? [...stored, ...c.custom]
        : strategy === 'append'
          ? [...c.custom, ...stored]
          : stored;
    host.requestUpdate();
  } catch (error) {
    host.event('storageError', { operation: 'load', error });
  }
}

async function saveCustom(host: SwatchesHost): Promise<void> {
  const adapter = adapterOf(host, 'customStorage');
  if (!adapter) return;
  try {
    await adapter.save(
      shown(rec(host).customStorageKey, 'war-color-picker:custom'),
      {
        version: SCHEMA,
        swatches: collectionsOf(host).custom,
      },
    );
  } catch (error) {
    host.event('storageError', { operation: 'save', error });
  }
}

const emitCustom = (host: SwatchesHost) => {
  void saveCustom(host);
  host.event('customSwatchesChange', {
    swatches: collectionsOf(host).custom.map((e) =>
      typeof e === 'string' ? e : { ...(e as object) },
    ),
  });
};

export function addCustom(
  host: SwatchesHost,
  color?: string | WarColorPickerColor,
): { ok: boolean; reason?: string } {
  const c = collectionsOf(host);
  customsOf(host);
  const reject = (reason: string) => {
    host.event('customAddRejected', { reason });
    return { ok: false, reason };
  };
  const parsed = color === undefined ? host.color : host.parseAny(color);
  if (!parsed) return reject('invalid');
  const full = { h: parsed.h, s: parsed.s, v: parsed.v, a: parsed.a ?? 1 };
  if (rec(host).showNoColor && color === undefined && isNoColor(host))
    return reject('no-color');
  if (c.custom.length >= Math.max(0, Math.trunc(num(host, 'customMax', 16))))
    return reject('max');
  const key = colorKey(full);
  if (
    !rec(host).allowDuplicates &&
    c.custom.some((e) => keyOf(host, e) === key)
  )
    return reject('duplicate');
  c.custom.push(cssHex(full));
  emitCustom(host);
  host.requestUpdate();
  return { ok: true };
}

export function removeCustom(host: SwatchesHost, index: number): boolean {
  const c = collectionsOf(host);
  customsOf(host);
  if (
    rec(host).allowCustomRemove === false ||
    index < 0 ||
    index >= c.custom.length
  )
    return false;
  const [entry] = c.custom.splice(index, 1);
  c.removed = { entry: entry!, index };
  emitCustom(host);
  host.requestUpdate();
  if (c.custom.length === 0)
    void host.updateComplete.then(() =>
      host.shadowRoot?.querySelector<HTMLElement>('button.add')?.focus(),
    );
  else focusSwatch(host, viewOf(host).focus ?? 0);
  return true;
}

/** Moves a custom swatch; both indexes are clamped to the list. */
export function moveCustom(
  host: SwatchesHost,
  from: number,
  to: number,
): boolean {
  const c = collectionsOf(host);
  customsOf(host);
  const last = c.custom.length - 1;
  const a = Math.min(last, Math.max(0, from));
  const b = Math.min(last, Math.max(0, to));
  if (last < 1 || a === b) return false;
  const [entry] = c.custom.splice(a, 1);
  c.custom.splice(b, 0, entry!);
  emitCustom(host);
  host.requestUpdate();
  return true;
}

/** Starts a pointer drag of a custom swatch; the drop target is the swatch under the pointer. */
/** Finds the swatch under the pointer and moves the dragged swatch there. */
function resolveDropTarget(
  host: SwatchesHost,
  root: ShadowRoot,
  local: number,
  cancel: boolean,
  ev: PointerEvent | undefined,
): { ok: boolean; to: number } {
  const target =
    ev &&
    (
      root.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null
    )?.closest<HTMLElement>('.custom-grid .sw');
  const to = target ? Number(target.dataset.local) : -1;
  const ok = !cancel && to >= 0;
  if (ok) moveCustom(host, local, to);
  return { ok, to };
}


export function dragCustom(host: SwatchesHost, e: PointerEvent, local: number): void {
  if (
    !rec(host).allowCustomReorder ||
    e.button !== 0 ||
    host.disabled ||
    host.readonly
  )
    return;
  const root = host.shadowRoot!;
  let dragging = false;
  const finish = (cancel: boolean, ev?: PointerEvent) => {
    root.removeEventListener('pointermove', move as EventListener);
    root.removeEventListener('pointerup', up as EventListener);
    root.removeEventListener('pointercancel', abort);
    host.ownerDocument.removeEventListener('keydown', esc, true);
    if (!dragging) return;
    const { ok, to } = resolveDropTarget(host, root, local, cancel, ev);
    host.event('reorderEnd', {
      from: local,
      to: ok ? to : local,
      cancelled: !ok,
    });
  };
  const move = (m: PointerEvent) => {
    if (
      !dragging &&
      Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) > 4
    ) {
      dragging = true;
      host.event('reorderStart', { from: local });
    }
  };
  const up = (u: PointerEvent) => finish(false, u);
  const abort = () => finish(true);
  const esc = (k: KeyboardEvent) => {
    if (k.key === 'Escape') {
      k.stopPropagation();
      finish(true);
    }
  };
  root.addEventListener('pointermove', move as EventListener);
  root.addEventListener('pointerup', up as EventListener);
  root.addEventListener('pointercancel', abort);
  host.ownerDocument.addEventListener('keydown', esc, true);
}

function undoCustom(host: SwatchesHost): boolean {
  const c = collectionsOf(host);
  if (!c.removed) return false;
  c.custom.splice(c.removed.index, 0, c.removed.entry);
  c.removed = undefined;
  emitCustom(host);
  host.requestUpdate();
  return true;
}

export function customControls(host: SwatchesHost): TemplateResult | typeof nothing {
  const c = collectionsOf(host);
  const max = Math.max(0, Math.trunc(num(host, 'customMax', 16)));
  const noColor = Boolean(rec(host).showNoColor) && isNoColor(host);
  return html`${
    rec(host).allowCustomAdd
      ? html`<button
          type="button"
          class="add"
          aria-label="Add current color"
          ?disabled=${host.disabled || host.readonly || c.custom.length >= max || noColor}
          @click=${() => addCustom(host)}
        >
          +
        </button>`
      : nothing
  }${
    c.removed
      ? html`<button
          type="button"
          class="undo"
          @click=${() => undoCustom(host)}
        >
          Undo
        </button>`
      : nothing
  }`;
}
