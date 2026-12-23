import { treeTokenName, treeIconUsesCurrentColor } from './tree-theme.js';
import type { TreeTemplateContext, TreeIconSource, TreeIconContext } from './tree-intl-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { TREE_ICONS } from './tree-intl-messages.js';
import { html, nothing } from 'lit';
import { TreeIntlLocale } from './tree-intl-locale.js';

/** Row tokens, templates and icons. */
export abstract class TreeIntlRows extends TreeIntlLocale {
  /**
   * Token overrides of one rendered row, by precedence from low to high:
   * level, then the row callback. Column tokens sit between them on cells.
   */
  rowTokens(
    row: unknown,
    id: string,
    level: number,
  ): { row: Record<string, string>; level: Record<string, string> } {
    const norm = (src: Record<string, string> | undefined) => {
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(src ?? {})) {
        const name = treeTokenName(k);
        if (name) out[name] = v;
      }
      return out;
    };
    return {
      level: norm(this.levelTokenSet(level)),
      row: norm(this.g.getRowTokens?.({ row, id, level })),
    };
  }


  /** The CSS class of a row from `rowClass`. */
  rowClassOf(row: unknown, id: string, level: number): string {
    const c = this.g.rowClass;
    return (typeof c === 'function' ? c({ row, id, level }) : c) ?? '';
  }


  /** The `part` list of a row: the structural part plus its state parts. */
  rowParts(
    expandable: boolean,
    open: boolean,
    selected: boolean,
    level: number,
  ): string {
    return [
      'row',
      expandable ? (open ? 'expanded' : 'collapsed') : 'leaf',
      selected ? 'selected' : '',
      `level-${Math.min(level, 20)}`,
    ]
      .filter(Boolean)
      .join(' ');
  }


  /** The locale, direction and message helper added to every template context. */
  templateContext(): TreeTemplateContext {
    return {
      locale: this.locale,
      direction: this.grid.colsUi.rtl ? 'rtl' : 'ltr',
      messages: (key, vars) => this.getMessage(key, vars),
    };
  }


  /**
   * Runs a template once per distinct context. A template that throws draws the
   * fallback and logs the error.
   */
  runTemplate(
    key: string,
    row: unknown,
    parts: readonly unknown[],
    make: () => unknown,
    fallback: unknown = '',
  ): unknown {
    const ctx = this.templateContext();
    const sig = JSON.stringify([...parts, ctx.locale, ctx.direction]);
    if (this.g.templateMemo !== false) {
      const hit = this.memo.get(key);
      if (hit && hit.row === row && hit.sig === sig) return hit.out;
    }
    let out: unknown;
    try {
      out = make();
    } catch (error) {
      devWarn(
        'war-tree-grid',
        `template "${key}" threw: ${String(error)}`,
        true,
      );
      return fallback;
    }
    if (this.memo.size > 3000) this.memo.clear();
    this.memo.set(key, { row, sig, out });
    return out;
  }


  /** Forgets cached template output for some cells, or for all of them. */
  invalidateTemplates(
    keys?: readonly string[],
    columns?: readonly string[],
  ): void {
    if (!keys && !columns) {
      this.memo.clear();
      return;
    }
    for (const k of [...this.memo.keys()]) {
      const [row, col] = k.split('|');
      if (
        (!keys || keys.includes(row!)) &&
        (!columns || columns.includes(col!))
      )
        this.memo.delete(k);
    }
  }


  /** Registers or replaces an icon by name. */
  registerIcon(name: string, source: TreeIconSource): void {
    this.registry.set(name, source);
    this.grid.requestUpdate();
  }


  /**
   * The drawn icon of a name, or undefined to use the built-in glyph. An empty
   * svg draws nothing. Unknown names warn once.
   */
  icon(name: string, context: TreeIconContext = {}): unknown {
    if (!Object.hasOwn(TREE_ICONS, name) && !this.warnedIcons.has(name)) {
      this.warnedIcons.add(name);
      devWarn('war-tree-grid', `unknown icon "${name}"`, true);
    }
    const custom = this.g.iconRenderer?.(name, context);
    const own = this.g.icons;
    const source =
      custom !== undefined
        ? custom
        : own && Object.hasOwn(own, name)
          ? own[name]
          : this.registry.get(name);
    if (source === undefined) return undefined;
    let body: unknown = source;
    let mirror = TREE_ICONS[name]?.mirrorInRtl ?? false;
    if (typeof source === 'object' && source !== null && 'svg' in source) {
      body = (source as { svg: unknown }).svg;
      const m = (source as { mirrorInRtl?: boolean }).mirrorInRtl;
      if (m !== undefined) mirror = m;
    }
    if (typeof body === 'function')
      body = (body as (c: TreeIconContext) => unknown)(context);
    if (typeof body === 'string') {
      if (body === '') return html`${nothing}`;
      if (body.trimStart().startsWith('<')) {
        if (!treeIconUsesCurrentColor(body))
          devWarn(
            'war-tree-grid',
            `icon "${name}" does not use currentColor and will not follow the theme`,
            true,
          );
        body = this.grid.expansion.safeSvg(body) ?? '';
      }
    }
    return html`<span
      class="icon"
      part="icon"
      data-icon=${name}
      data-mirror=${mirror ? '' : nothing}
      aria-hidden="true"
      >${body}</span
    >`;
  }
}
