import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { type NavHost, type Key, buffers, enabledKeys, type Item, matches, type Resolver, resolvers, jumpKeys, installed, isEditable, currentKey, getColumnCount } from './a11ynav-keys.js';

/** Appends text to the buffer and returns the matching key, if any. */
export function typeAheadFeed(
  host: NavHost,
  text: string,
  from?: Key,
): Key | undefined {
  const state = buffers.get(host) ?? { text: '' };
  buffers.set(host, state);
  clearTimeout(state.timer);
  state.timer = setTimeout(
    () => buffers.delete(host),
    host.a11y?.typeAheadTimeout ?? 500,
  );
  state.text += text;
  const keys = enabledKeys(host);
  const cycle = [...state.text].every((c) => c === state.text[0]);
  const needle = cycle ? state.text[0]! : state.text;
  const start = from === undefined ? -1 : keys.indexOf(from);
  for (let step = 1; step <= keys.length; step++) {
    const key = keys[(start + step + keys.length) % keys.length]!;
    // A growing buffer first re-checks the current item.
    const item = host.getItemByKey?.(key) as Item;
    if (matches(host, needle, item)) {
      host.dispatchEvent(
        new CustomEvent('war-type-ahead-match', {
          detail: { buffer: state.text, key },
          bubbles: true,
          composed: true,
        }),
      );
      return key;
    }
  }
  return undefined;
}


const typeAhead: Resolver = (host, event, keys, at) => {
  if (host.a11y?.typeAhead === false) return undefined;
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing)
    return undefined;
  if (event.key.length !== 1) return undefined;
  const state = buffers.get(host);
  if (event.key === ' ' && !state?.text) return undefined;
  if (
    event.key === '?' &&
    !state?.text &&
    host.a11y?.shortcutHelp !== false &&
    host.a11y?.keyBindings?.help !== false
  )
    return undefined;
  const current = at >= 0 ? keys[at] : undefined;
  const next = (state?.text ?? '') + event.key;
  const growing = next.length > 1 && ![...next].every((c) => c === next[0]);
  // A growing buffer re-checks the current item; a new or repeated one moves on.
  const found = typeAheadFeed(
    host,
    event.key,
    growing ? keys[at - 1] : current,
  );
  return found ?? null;
};

resolvers.push(typeAhead);


// Jump keys run before the arrow resolvers so Cmd+Arrow aliases win.
resolvers.unshift(jumpKeys);


function install(host: NavHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  const blockDisabled = (event: Event): void => {
    const row = (event.composedPath() as HTMLElement[]).find(
      (el) => el instanceof HTMLElement && el.matches('[data-war-row]'),
    );
    if (row?.getAttribute('aria-disabled') !== 'true') return;
    if (event instanceof KeyboardEvent && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
  };
  host.addEventListener('click', blockDisabled, { capture: true });
  host.addEventListener('keydown', blockDisabled, { capture: true });
  host.addEventListener('compositionend', (event) => {
    if (host.a11y?.typeAhead === false || !event.data) return;
    const target = event.composedPath()[0] as HTMLElement | undefined;
    if (target && isEditable(target)) return;
    const found = typeAheadFeed(host, event.data);
    if (found !== undefined) dataViewFeatures.focusItem?.(host as never, found);
  });
  host.addEventListener(
    'keydown',
    (event) => {
      if (host.a11y?.navigation === false || event.isComposing) return;
      if (event.defaultPrevented || isEditable(event.composedPath()[0])) return;
      const key = currentKey(host, event);
      const keys = enabledKeys(host);
      if (!keys.length) return;
      const all = host.visibleKeys();
      let at = key === undefined ? -1 : keys.indexOf(key);
      if (at < 0 && key !== undefined) {
        // Current item is disabled: step from its position among all items.
        const pos = all.indexOf(key);
        at = keys.findIndex((k) => all.indexOf(k) > pos) - 1;
        if (at < -1) at = keys.length - 1;
      }
      for (const resolve of resolvers) {
        const target = resolve(host, event, keys, at);
        if (target === undefined) continue;
        event.preventDefault();
        event.stopPropagation();
        if (target !== null && target !== key)
          dataViewFeatures.focusItem?.(host as never, target);
        return;
      }
    },
    { capture: true },
  );
}


const warnedFollow = new WeakSet<object>();


/** Disabled rows, non-color selection marker and the follows-focus warning. */
function syncSelectionA11y(host: NavHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  const h = host as unknown as {
    selectionMode?: string;
    selectionOptions?: { selectionFollowsFocus?: boolean };
  };
  if (
    h.selectionOptions?.selectionFollowsFocus &&
    h.selectionMode === 'multiple' &&
    !warnedFollow.has(host)
  ) {
    warnedFollow.add(host);
    console.warn(
      'WarDataView: selectionFollowsFocus is ignored in multiple selection mode.',
    );
  }
  for (const row of root.querySelectorAll<HTMLElement>('[data-war-row]')) {
    const item = host.getItemByKey?.(
      host
        .visibleKeys()
        .find((k) => String(k) === row.getAttribute('data-key'))!,
    ) as Item | undefined;
    const options = (host as { selectionOptions?: { isItemDisabled?(item: unknown, key: unknown): boolean } }).selectionOptions;
    const disabled =
      !!item &&
      ((host.a11y?.isItemDisabled?.(item) ?? item.disabled === true) ||
        !!options?.isItemDisabled?.(item, host.visibleKeys().find((k) => String(k) === row.getAttribute('data-key'))));
    if (disabled) row.setAttribute('aria-disabled', 'true');
    else row.removeAttribute('aria-disabled');
    const selected = row.getAttribute('aria-selected') === 'true';
    row.toggleAttribute('data-selected', selected);
    const marker = row.querySelector('[part="selected-indicator"]');
    if (selected && !marker) {
      const el = document.createElement('span');
      el.setAttribute('part', 'selected-indicator');
      el.setAttribute('aria-hidden', 'true');
      el.textContent = '✓';
      row.append(el);
    } else if (!selected && marker) marker.remove();
  }
}


/**
 * A virtual card grid counts lines and columns, as the indexes of its cards do: only part of
 * it is drawn, so the counts cannot be read from the page.
 */
function syncLineCounts(host: NavHost, columns: number, count: number): void {
  const grid = host as { virtualization?: { enabled?: boolean } };
  if (host.layout !== 'grid' || !grid.virtualization?.enabled) return;
  const container = host.shadowRoot?.querySelector('[data-war-container]');
  if (container?.getAttribute('role') !== 'grid') return;
  container.setAttribute('aria-rowcount', String(Math.ceil(count / columns)));
  container.setAttribute('aria-colcount', String(columns));
}

/** Installs the keys and marks the drawn rows with their state and place. */
export function syncNav(host: NavHost): void {
  install(host);
  syncSelectionA11y(host);
  if (host.layout === 'grid' || host.layout === 'masonry') {
    const cols = getColumnCount(host);
    const rows =
      host.shadowRoot?.querySelectorAll<HTMLElement>('[data-war-row]');
    const keys = host.visibleKeys();
    rows?.forEach((row) => {
      const at = keys.findIndex(
        (k) => String(k) === row.getAttribute('data-key'),
      );
      if (at < 0) return;
      row.setAttribute('aria-rowindex', String(Math.floor(at / cols) + 1));
      row.setAttribute('aria-colindex', String((at % cols) + 1));
    });
    syncLineCounts(host, cols, keys.length);
  }
  const container = host.shadowRoot?.querySelector<HTMLElement>(
    '[data-war-container]',
  );
  if (container?.getAttribute('role') === 'listbox')
    container.setAttribute('aria-orientation', 'vertical');
  else container?.removeAttribute('aria-orientation');
}


registerDataViewFeatures({ syncNav: syncNav, getColumnCount: getColumnCount });
