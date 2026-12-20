import { type TreeRow, type TreeNode, type TreeLoadState, nodeState } from './tree-model.js';
import type { TreeToggleIcon, TreeToggleContext } from './tree-expansion-types.js';
import { html, type TemplateResult, nothing } from 'lit';
import { getNodeChain } from './tree-expansion-support.js';
import { TreeExpansionPersist } from './tree-expansion-persist.js';

/** Rendering of toggles, lead guides and row tab stops. */
export abstract class TreeExpansionRender extends TreeExpansionPersist {
  // --------------------------------------------------------------- render

  rendered(rows: TreeRow[]): void {
    const keys = new Set(rows.map((r) => r.key));
    if (this.animateNext) {
      this.animateNext = false;
      const inserted = rows.filter((r) => !this.previousKeys.has(r.key));
      const a = this.grid.expandAnimation;
      if (
        a &&
        !this.reducedMotion() &&
        inserted.length > 0 &&
        inserted.length <= (a.maxAnimatedRows ?? 100) &&
        this.previousKeys.size
      ) {
        this.enter = new Set(inserted.map((r) => r.key));
        clearTimeout(this.enterTimer);
        this.enterTimer = setTimeout(() => {
          this.enter = new Set();
          this.grid.requestUpdate();
        }, a.duration ?? 200);
      }
    }
    this.previousKeys = keys;
    this.rows = rows;
    if (this.focusId && !keys.has(this.focusId)) {
      // The focused row went away: the configured strategy picks the next one.
      const next =
        this.grid.a11y.recover(this.focusId, rows, this.focusChain) ??
        this.focusChain.find((id) => keys.has(id));
      this.focusId = next ?? rows.find((r) => r.kind === 'node')?.key;
      if (this.hadFocus && this.focusId) this.focusRow(this.focusId);
    } else if (!this.focusId)
      this.focusId = rows.find((r) => r.kind === 'node')?.key;
    this.grid.a11y.noteRows(rows);
  }


  focusedId(): string | undefined {
    return this.focusId;
  }

  tabIndexFor(id: string): number {
    return id === this.focusId && this.grid.a11y.focusMode() !== 'cell'
      ? 0
      : -1;
  }

  cellTabIndex(id: string, field: string): number {
    if (this.grid.a11y.focusMode() !== 'cell') return -1;
    return id === this.focusId &&
      field === (this.focusField ?? this.grid.treeField)
      ? 0
      : -1;
  }

  isEntering(key: string): boolean {
    return this.enter.has(key);
  }

  isRevealed(key: string): boolean {
    return this.highlighted === key;
  }


  icon(source: TreeToggleIcon | undefined, ctx: TreeToggleContext): unknown {
    if (!source) return undefined;
    if (typeof source === 'function') return source(ctx);
    if (source.trimStart().startsWith('<')) return this.safeSvg(source);
    const Icon = globalThis.customElements.get('war-icon');
    return Icon
      ? Object.assign(document.createElement('war-icon'), { name: source })
      : html`<span
          class="icon-name"
          data-icon=${source}
          aria-hidden="true"
        ></span>`;
  }


  safeSvg(markup: string): Node | undefined {
    const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
    const root = doc.documentElement as Element | null;
    if (!root || root.localName !== 'svg' || doc.querySelector('parsererror'))
      return undefined;
    for (const el of [...root.querySelectorAll('*'), root]) {
      if (/^(script|foreignobject|iframe|object|embed)$/i.test(el.localName))
        el.remove();
      else
        for (const attr of [...el.attributes])
          if (/^on/i.test(attr.name) || /^\s*javascript:/i.test(attr.value))
            el.removeAttribute(attr.name);
    }
    root.setAttribute('aria-hidden', 'true');
    return document.importNode(root, true);
  }


  renderToggle(
    node: TreeNode,
    expandable: boolean,
    open: boolean,
    load: TreeLoadState,
  ): TemplateResult {
    const grid = this.grid;
    if (!expandable)
      return grid.leafToggleSpacer === false
        ? html`${nothing}`
        : html`<span class="toggle spacer" aria-hidden="true"></span>`;
    const ctx: TreeToggleContext = {
      row: node.row,
      level: node.level,
      expanded: open,
      loading: load === 'loading',
      error: load === 'error',
      toggle: () => this.toggle(node.id, 'pointer'),
      ...grid.intl.templateContext(),
    };
    const icons = grid.toggleIcons ?? {};
    let content: unknown;
    const named = grid.intl.icon(
      ctx.loading ? 'loading' : open ? 'collapse' : 'expand',
      ctx,
    );
    if (grid.toggleTemplate) content = grid.toggleTemplate(ctx);
    else if (named !== undefined) content = named;
    else if (ctx.loading && icons.loading)
      content = this.icon(icons.loading, ctx);
    else if (open && icons.expanded) content = this.icon(icons.expanded, ctx);
    else if (!open && icons.collapsed)
      content = this.icon(icons.collapsed, ctx);
    else if (ctx.loading) content = html`<span class="spin"></span>`;
    else
      content = html`<span
        class="chev"
        data-open=${open ? 'true' : nothing}
      ></span>`;
    return html`<span
      class="toggle ${grid.toggleRotate ? 'rotate' : ''} ${open ? 'open' : ''}"
      part="toggle"
      data-no-mirror=${grid.mirrorToggleIcons === false ? '' : nothing}
      data-toggle
      aria-hidden="true"
      >${content}</span
    >`;
  }


  /** Guides or connectors that sit before the toggle of one row. */
  renderLead(row: TreeRow): TemplateResult | typeof nothing {
    const grid = this.grid;
    if (row.level < 2 || (!grid.connectorLines && !grid.indentGuides))
      return nothing;
    const chain: TreeNode[] = getNodeChain(row);
    const later = (n: TreeNode) => {
      const parent = nodeState(n).parent;
      const siblings = parent ? nodeState(parent).children : grid.model.roots;
      return siblings.indexOf(n) < siblings.length - 1;
    };
    const columns = row.level - 1;
    if (grid.connectorLines) {
      return html`${Array.from({ length: columns }, (_, j) => {
        const owner = chain[j + 1]!;
        const kind =
          j === columns - 1
            ? later(owner)
              ? 'tee'
              : 'elbow'
            : later(owner)
              ? 'pass'
              : 'blank';
        return html`<span
          class="conn ${kind} ${
            grid.connectorStyle === 'dashed' ? 'dashed' : ''
          }"
          data-connector=${kind}
          aria-hidden="true"
        ></span>`;
      })}`;
    }
    const active =
      grid.indentGuideHighlight && this.focusId
        ? grid.model.getNode(this.focusId)
        : undefined;
    const activeParent = active ? nodeState(active).parent : undefined;
    const activeColumn = activeParent ? activeParent.level : -1;
    const underActive = !!activeParent && chain.includes(activeParent);
    return html`${Array.from(
      { length: columns },
      (_, j) =>
        html`<span
          class="guide"
          data-guide=${j}
          data-active=${underActive && j === activeColumn ? 'true' : nothing}
          aria-hidden="true"
        ></span>`,
    )}`;
  }
}
