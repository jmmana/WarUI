/** Drilldown breadcrumbs and notes of `war-bar-chart`. */
import { html, nothing } from 'lit';
import type { DrillController } from './bar-chart-drill.js';

type Crumb = { name: string; depth: number } | undefined;

/** Lists the crumbs to show, folding the middle ones into an ellipsis. */
function listCrumbs(c: DrillController, root: string): Crumb[] {
  const names = [root, ...c.path.map((level) => level.name)];
  const max = c.options.maxCrumbs ?? 4;
  const crumbs = names.map((name, depth) => ({ name, depth }));
  return crumbs.length > max
    ? [crumbs[0]!, undefined, ...crumbs.slice(1 - max)]
    : crumbs;
}

/** Renders the back button and the breadcrumb trail. */
function renderCrumbs(
  c: DrillController,
  text: (key: string) => string,
  shown: Crumb[],
) {
  return html`<nav class="crumbs" aria-label=${text('breadcrumb')}>
    <button type="button" class="back" @click=${() => c.to(c.depth - 1)}>
      ${text('back')}
    </button>
    ${shown.map((crumb) =>
      !crumb
        ? html`<span>…</span>`
        : crumb.depth === c.depth
          ? html`<span aria-current="location">${crumb.name}</span>`
          : html`<button
              type="button"
              class="crumb"
              @click=${() => c.to(crumb.depth)}
            >
              ${crumb.name}
            </button>`,
    )}
  </nav>`;
}

/** Renders the loading and load-error notes. */
function renderNotes(c: DrillController, text: (key: string) => string) {
  return html`${
    c.loading
      ? html`<p class="loading" role="status">
          ${text('loading')} ${c.loading}
        </p>`
      : nothing
  }
  ${
    c.failed
      ? html`<p class="load-error" role="alert">
          ${text('loadError')}
          <button type="button" class="retry" @click=${() => c.down(c.failed)}>
            ${text('retry')}
          </button>
        </p>`
      : nothing
  }`;
}

/** Renders the breadcrumbs, the parent note and the loading notes. */
export function renderDrill(c: DrillController, text: (key: string) => string) {
  if (!c.enabled) return nothing;
  const shown = listCrumbs(c, c.options.rootLabel ?? text('all'));
  const parent = c.path.at(-1);
  return html`${
    c.depth && c.options.breadcrumb !== false
      ? renderCrumbs(c, text, shown)
      : nothing
  }
  ${
    parent && c.options.showParent
      ? html`<p class="parent">
          ${c.options.showParent(parent.datum, parent.name)}
        </p>`
      : nothing
  }
  ${renderNotes(c, text)}`;
}
