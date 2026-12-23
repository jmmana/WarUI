import { html, type PropertyValues } from 'lit';
import { collapseGroupRequests } from './group-control.js';
import { type WarCollapseGroupChangeDetail, type Panel, same, fold } from './collapse-group-types.js';
import { WarCollapse, type WarCollapseToggleDetail } from './war-collapse.js';
import type { WarCollapseGroup } from './war-collapse-group.js';

/** Runs isAvailable for WarCollapseGroup. */
export function isAvailableGroup(host: WarCollapseGroup, panel: Panel, index: number): boolean {
    return (
      !panel.element.disabled &&
      !panel.element.hidden &&
      (!host.steps || index <= host['stepLimit'])
    );
  }

/** Runs selectKeys for WarCollapseGroup. */
export function selectKeysGroup(host: WarCollapseGroup, keys: readonly string[], panels: Panel[]): string[] {
    const retained = panels
      .filter(({ element }) => element.disabled && element.open)
      .map(({ key }) => key);
    const requested = new Set(retained);
    for (const key of keys) {
      const index = panels.findIndex((panel) => panel.key === key);
      if (index < 0 || !isAvailableGroup(host, panels[index]!, index)) continue;
      if (requested.size >= host['limit']) break;
      requested.add(key);
    }
    if (
      !requested.size &&
      host['limit'] === 1 &&
      (!host.collapsible || host.steps)
    ) {
      const first = panels.find((panel, index) =>
        isAvailableGroup(host, panel, index),
      );
      if (first) requested.add(first.key);
    }
    return panels.filter(({ key }) => requested.has(key)).map(({ key }) => key);
  }

/** Runs apply for WarCollapseGroup. */
export function applyGroup(host: WarCollapseGroup, keys: readonly string[], source: WarCollapseGroupChangeDetail['source'], panels = host["panels"]): void {
    const next = selectKeysGroup(host, keys, panels);
    const open = new Set(next);
    for (const { element, key } of panels) {
      if (element.open !== open.has(key)) element.open = open.has(key);
    }
    const previous = host['committed'];
    if (same(next, previous)) return;
    host['committed'] = Object.freeze(next);
    if (host.hasUpdated)
      host['emit']('accordion-change', {
        value: host['committed'],
        previous,
        source,
      });
    host.requestUpdate();
  }

/** Runs select for WarCollapseGroup. */
export function selectGroup(host: WarCollapseGroup, panel: WarCollapse, { open }: WarCollapseToggleDetail): boolean {
    const panels = host['panels'];
    const index = panels.findIndex(({ element }) => element === panel);
    const entry = panels[index];
    if (!entry || !isAvailableGroup(host, entry, index)) return false;
    const current = host['committed'];
    if (!open && host['single'] && (!host.collapsible || host.steps)) return false;
    if (open && !host['single'] && current.length >= host['limit']) return false;
    const keys = open
      ? host['limit'] === 1
        ? [entry.key]
        : [...current, entry.key]
      : current.filter((key) => key !== entry.key);
    applyGroup(host, keys, 'panel', panels);
    return panel.open === open;
  }

/** Registers the panels in the group and releases the ones that left. */
function trackPanels(host: WarCollapseGroup, panels: Panel[]): void {
    const live = new Set(panels.map(({ element }) => element));
    for (const element of host['managed']) {
      if (!live.has(element)) {
        collapseGroupRequests.delete(element);
        const hidden = host['hiddenBeforeSearch'].get(element);
        if (hidden !== undefined) element.hidden = hidden;
        host['hiddenBeforeSearch'].delete(element);
      }
    }
    for (const element of live)
      collapseGroupRequests.set(element, (detail) =>
        selectGroup(host, element, detail),
      );
    host['managed'] = live;
}

/** Hides unmatched panels while searching and selects the matches. */
function filterBySearch(host: WarCollapseGroup, panels: Panel[], pending: readonly string[] | undefined, changed: PropertyValues): void {

      host['searchBase'] ??= pending ?? host['committed'];
      for (const { element } of panels) {
        if (!host['hiddenBeforeSearch'].has(element))
          host['hiddenBeforeSearch'].set(element, element.hidden);
        element.hidden =
          host['hiddenBeforeSearch'].get(element) === true ||
          !host['matchesText'](`${element.label} ${element.textContent ?? ''}`);
      }
      const selectMatches =
        changed.has('search') ||
        changed.has('matcher') ||
        changed.has('items') ||
        changed.has('searchable');
      applyGroup(host, 
        pending ??
          (selectMatches ? panels.map(({ key }) => key) : host['committed']),
        'search',
        panels,
      );
}

/** Applies the committed state once the search is cleared or the children changed. */
function applyAfterSearch(host: WarCollapseGroup, panels: Panel[], pending: readonly string[] | undefined, changed: PropertyValues): void {
    if (host['searchBase']) {
      host['restoreSearch']();
      applyGroup(host, pending ?? host['searchBase'], 'search', panels);
      host['searchBase'] = undefined;
      return;
    }
    // Read child state first. This includes markup/defaults for new panels and
    // property changes on authored panels without waiting for child animations.
    const childKeys = panels
      .filter(({ element }) => element.open ?? element.defaultOpen)
      .map(({ key }) => key);
    applyGroup(host, 
      pending ?? childKeys,
      pending ? 'property' : changed.has('items') ? 'items' : 'panel',
      panels,
    );
}

/** Syncs the step limit, the panel registry and the search filter after an update. */
export function updatedGroup(host: WarCollapseGroup, changed: PropertyValues): void {
    const panels = host['panels'];
    if (host.steps) {
      const first = panels.findIndex(
        ({ element }) => !element.disabled && !element.hidden,
      );
      host['stepLimit'] = Math.max(host['stepLimit'], first);
    }
  trackPanels(host, panels);
    const pending = host['pending'];
    host['pending'] = undefined;
  if (host['query']) return filterBySearch(host, panels, pending, changed);
  applyAfterSearch(host, panels, pending, changed);
}

/** Unlock and select the next enabled step. */
export function nextGroup(host: WarCollapseGroup): boolean {
    if (!host.steps) return false;
    const panels = host['panels'];
    const index = panels.findIndex(({ key }) => key === host['committed'][0]);
    const next = panels.findIndex(
      ({ element }, position) =>
        position > index && !element.disabled && !element.hidden,
    );
    if (index < 0 || next < 0) return false;
    host['stepLimit'] = Math.max(host['stepLimit'], next);
    applyGroup(host, [panels[next]!.key], 'steps', panels);
    return host['committed'][0] === panels[next]!.key;
  }

/** Move an item to another panel's position. Data and authored panels move within their own section. */
export function movePanelGroup(host: WarCollapseGroup, key: string, targetKey: string): boolean {
    if (!host.reorderable || key === targetKey) return false;
    const panels = host['panels'];
    const from = panels.findIndex((panel) => panel.key === key);
    const to = panels.findIndex((panel) => panel.key === targetKey);
    const moving = panels[from]?.element;
    const target = panels[to]?.element;
    if (
      !moving ||
      !target ||
      (moving.parentNode === host) !== (target.parentNode === host)
    )
      return false;
    const order = panels.map((panel) => panel.key);
    order.splice(from, 1);
    order.splice(to, 0, key);
    if (moving.parentNode === host)
      host.insertBefore(moving, from < to ? target.nextSibling : target);
    else {
      const items = [...host['data']];
      const [item] = items.splice(from, 1);
      if (!item) return false;
      items.splice(to, 0, item);
      host.items = items;
    }
    host['emit']('accordion-reorder', { order, key });
    return true;
  }

/** Fades the removed node out and resolves false when the animation fails. */
async function fadeOutNode(host: WarCollapseGroup, node: Element | null, key: string): Promise<boolean> {
    const reduce = host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    try {
      if (node?.animate && !reduce) {
        const motion = node.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 140,
        });
        await motion.finished;
      }
    } catch {
      return false;
    } finally {
      host['removing'].delete(key);
    }
  return true;
}

/** Moves focus to the next available panel when the removed one held focus. */
function refocusAfterRemoval(host: WarCollapseGroup, panel: Panel, node: Element | null): void {
    const index = host['panels'].findIndex(
      ({ element }) => element === panel.element,
    );
    const alternatives = host['panels'].filter(
      ({ element }, position) =>
        element !== panel.element &&
        isAvailableGroup(host, host['panels'][position]!, position),
    );
    const replacement =
      alternatives.find((entry) => host['panels'].indexOf(entry) > index) ??
      alternatives.at(-1);
    if (
      node?.matches(':focus-within') ||
      (host.ownerDocument.activeElement &&
        node?.contains(host.ownerDocument.activeElement))
    ) {
      replacement?.element.triggerButton?.focus();
    }
}

/** Remove a panel and retain the rest of the selection. */
export async function removePanelGroup(host: WarCollapseGroup, key: string): Promise<boolean> {
    const panel = host['panels'].find((entry) => entry.key === key);
    if (
      !host.removable ||
      !panel ||
      panel.element.disabled ||
      host['removing'].has(key)
    )
      return false;
    host['removing'].add(key);
    const node =
      panel.element.parentNode === host
        ? panel.element
        : panel.element.parentElement;
    if (!(await fadeOutNode(host, node, key))) return false;
    if (
      !host.isConnected ||
      !host['panels'].some(({ element }) => element === panel.element)
    )
      return false;
    refocusAfterRemoval(host, panel, node);
    if (panel.element.parentNode === host) panel.element.remove();
    else host.items = host['data'].filter((item) => item.key !== key);
    await host.updateComplete;
    host['emit']('accordion-remove', { key });
    return true;
  }

/** Runs highlighted for WarCollapseGroup. */
export function highlightedGroup(host: WarCollapseGroup, text: string) {
    const query = host['query'];
    // The default matcher folds accents; map each folded character back to the
    // source range so original text stays intact in the mark.
    if (!query || host.matcher) return text;
    const needle = fold(query);
    const normal = fold(text);
    const start = normal.indexOf(needle);
    if (start < 0 || !needle) return text;
    const offsets: number[] = [];
    let offset = 0;
    for (const char of text) {
      for (let i = 0; i < fold(char).length; i++) offsets.push(offset);
      offset += char.length;
    }
    const begin = offsets[start] ?? 0;
    const end = offsets[start + needle.length] ?? text.length;
    return html`${text.slice(0, begin)}<mark>${text.slice(begin, end)}</mark>${text.slice(end)}`;
  }
