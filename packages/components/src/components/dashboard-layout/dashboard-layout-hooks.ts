import { dashboardBodyOverflow } from '@warlockcode/warui-core/dashboard/panel-definitions';
import { html, nothing, type TemplateResult } from 'lit';
import type { WarDashboardLayoutHost } from './dashboard-layout-host.js';
import type { DashboardItem } from './dashboard-layout-types.js';

/** The classes `partClass` added to each part, so a new value can take them away. */
const added = new WeakMap<Element, string[]>();

/** Gives every part its stable class, `data-part` and the classes of `partClass`. */
export function applyPartHooks(
  root: ParentNode,
  extra: string | Record<string, string> | null,
): void {
  for (const el of root.querySelectorAll<HTMLElement>('[part]')) {
    const name = el.getAttribute('part')!;
    const text = typeof extra === 'string' ? extra : (extra?.[name] ?? '');
    el.classList.remove(...(added.get(el) ?? []));
    const own = text
      .split(' ')
      .filter((value) => value && !el.classList.contains(value));
    added.set(el, own);
    el.dataset['part'] = name;
    el.classList.add(`war-dash__${name}`, ...own);
  }
}

/** The classes `tileClass` gives each panel; none when it answers nothing or throws. */
export class TileClasses {
  // By item object, so the entry of a removed panel goes with it.
  private readonly last = new WeakMap<
    DashboardItem,
    { fn: unknown; items: unknown; key: string; value: string }
  >();

  get(
    host: WarDashboardLayoutHost,
    item: DashboardItem,
    state: Record<string, unknown>,
    fail: (error: unknown) => void,
  ): string {
    const fn = host.tileClass;
    const key = Object.values(state).join();
    // While a panel is dragged, or with `cacheTileClass`, equal inputs are not asked again.
    const known = this.last.get(item);
    if (
      (host.drag || host.cacheTileClass) &&
      known?.fn === fn &&
      known.items === host.items &&
      known.key === key
    )
      return known.value;
    try {
      const value = fn?.(item, state) || '';
      this.last.set(item, { fn, items: host.items, key, value });
      return value;
    } catch (error) {
      fail(error);
      return '';
    }
  }
}

/** Marks a panel focused from the keyboard. */
export function handleTileFocus(event: Event): void {
  const tile = event.currentTarget as HTMLElement;
  tile.toggleAttribute('data-focus-visible', tile.matches(':focus-visible'));
}

/** Takes the keyboard focus mark away. */
export function handleTileBlur(event: Event): void {
  (event.currentTarget as Element).removeAttribute('data-focus-visible');
}

/** The hidden description and the body of a panel. */
export function renderPanelBody(item: DashboardItem): TemplateResult {
  return html`${item.description ? html`<span id=${`d-${item.id}`} class="sr-only">${item.description}</span>` : nothing}
    <div
      class=${`body overflow-${dashboardBodyOverflow(item.bodyOverflow)}`}
      part="body"
    >
      <slot name=${`slot-${item.id}`}>${item.content ?? ''}</slot>
    </div>`;
}
