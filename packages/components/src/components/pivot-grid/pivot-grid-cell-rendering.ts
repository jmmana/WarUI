import { html, svg } from 'lit';
import type { WarPivotGridCellContext } from './pivot-format.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridCellRenderContext, WarPivotGridHeaderRenderer } from './pivot-grid-render-types.js';
import type { WarPivotGridHeaderContext } from './pivot-grid-state-types.js';
import type { PivotCellEffects } from './pivot-rules.js';

/** Executes measureCaption for WarPivotGrid. */
export function measureCaption(host: PivotGridHost, vi: number): string {
  return host.values.length > 1
    ? (host.values[vi]?.caption ?? host.values[vi]?.field ?? '')
    : '';
}

/** Executes tpl for WarPivotGrid. */
export function handleTpl(host: PivotGridHost, template: WarPivotGridHeaderRenderer | undefined, ctx: WarPivotGridHeaderContext, fallback: unknown,): unknown {
  if (!template) return fallback;
  try {
    return template(ctx);
  } catch (error) {
    host.warnOnce(`header renderer failed: ${String(error)}`);
    return fallback;
  }
}

/** Executes safeCorner for WarPivotGrid. */
export function handleSafeCorner(host: PivotGridHost, captions: readonly string[], fallback: string): unknown {
  try {
    return host.cornerRenderer?.({ captions }) ?? fallback;
  } catch (error) {
    host.warnOnce(`corner renderer failed: ${String(error)}`);
    return fallback;
  }
}

/** Executes cellBody for WarPivotGrid. */
export function handleCellBody(host: PivotGridHost, text: string, ctx: WarPivotGridCellContext, fx: PivotCellEffects | undefined, live: Map<string, WarPivotGridCellRenderContext>, key: string, state: string,): unknown {
  let body: unknown = text;
  if (host.cellRenderer && state !== 'parent' && host.fast) {
    const ph = host.placeholderRenderer?.({
      area: 'data',
      rowPath: ctx.rowPath,
      colPath: ctx.columnPath,
      raw: ctx.rawValue,
      formatted: text,
    });
    if (ph !== undefined) body = ph;
  } else if (host.cellRenderer && state !== 'parent') {
    const rc: WarPivotGridCellRenderContext = {
      ...ctx,
      formattedValue: text,
      refresh: () => host.requestUpdate(),
    };
    try {
      const out = host.cellRenderer(rc);
      if (out !== undefined) body = out;
      live.set(key, rc);
    } catch (error) {
      host.warnOnce(`cell renderer failed: ${String(error)}`);
    }
  }
  if (fx?.icon) {
    const i = fx.icon;
    const glyph = i.def?.path
      ? svg`<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d=${i.def.path} fill="currentColor"></path></svg>`
      : html`<span aria-hidden="true">${i.def?.glyph ?? ''}</span>`;
    return html`<span
        class="cf-icon"
        data-icon=${i.id}
        role="img"
        aria-label=${i.label}
        >${glyph}</span
      >${i.iconOnly ? html`<span class="cf-text" hidden>${body}</span>` : body}`;
  }
  if (fx?.bar && !fx.bar.showValue)
    return html`<span class="cf-text" hidden>${body}</span>`;
  return body;
}

/** Executes settleCells for WarPivotGrid. */
export function handleSettleCells(host: PivotGridHost, live: Map<string, WarPivotGridCellRenderContext>,): string {
  const gone = [...host.rendered].filter(([k]) => !live.has(k));
  host.rendered = live;
  if (gone.length && host.cellRendererDestroy)
    queueMicrotask(() => {
      for (const [, c] of gone) host.safeDestroy(c);
    });
  return '';
}

/** Executes safeDestroy for WarPivotGrid. */
export function handleSafeDestroy(host: PivotGridHost, c: WarPivotGridCellRenderContext): void {
  try {
    host.cellRendererDestroy?.(c);
  } catch (error) {
    host.warnOnce(`cell renderer destroy failed: ${String(error)}`);
  }
}
