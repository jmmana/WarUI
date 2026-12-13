import { registerDataViewFeatures } from './features.js';
import type { WarDataViewA11y } from './a11ynames.js';

type Politeness = 'polite' | 'assertive';

interface AnnounceHost extends HTMLElement {
  a11y?: WarDataViewA11y;
  announcement: string;
  itemCount: number;
  readonly shadowRoot: ShadowRoot | null;
}

const installed = new WeakSet<object>();
const timers = new WeakMap<object, ReturnType<typeof setTimeout>>();
const last = new WeakMap<object, string>();

const message = (host: AnnounceHost, key: string, fallback: string): string =>
  host.a11y?.messages?.[key] ?? fallback;

function region(
  host: AnnounceHost,
  politeness: Politeness,
): HTMLElement | null {
  const root = host.shadowRoot;
  if (!root) return null;
  const part = `announcer-${politeness}`;
  let el = root.querySelector<HTMLElement>(`[part="${part}"]`);
  if (!el) {
    el = document.createElement('div');
    el.setAttribute('part', part);
    el.setAttribute('aria-atomic', 'true');
    if (politeness === 'assertive') {
      el.setAttribute('role', 'alert');
      el.setAttribute('aria-live', 'assertive');
    } else {
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
    }
    el.style.setProperty('position', 'absolute');
    el.style.setProperty('width', '1px');
    el.style.setProperty('height', '1px');
    el.style.setProperty('overflow', 'hidden');
    el.style.setProperty('clip-path', 'inset(50%)');
    root.append(el);
  }
  return el;
}

/** Announces through the callback, the built-in region, or nowhere. */
export function announce(
  host: AnnounceHost,
  text: string,
  politeness: Politeness = 'polite',
): void {
  const mode = host.a11y?.announcer ?? 'built-in';
  if (mode === 'off') return;
  if (typeof mode === 'function') {
    mode(text, politeness);
    return;
  }
  const el = region(host, politeness);
  if (!el) return;
  // Repeated identical messages are reset so they are read again.
  const repeat = last.get(el) === text;
  last.set(el, text);
  el.textContent = '';
  el.textContent = repeat ? `${text} ` : text;
}

function install(host: AnnounceHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  region(host, 'polite');
  region(host, 'assertive');
  host.addEventListener('war-load-state-change', (event) => {
    const { previous, current } = (
      event as CustomEvent<{ previous: string; current: string }>
    ).detail;
    clearTimeout(timers.get(host));
    // The built-in loaded message would duplicate this announcer.
    host.announcement = '';
    if (current === 'loading' || current === 'refreshing') {
      timers.set(
        host,
        setTimeout(() => {
          if (host.isConnected)
            announce(host, message(host, 'loading', 'Loading results…'));
        }, host.a11y?.announceLoadingDelay ?? 500),
      );
    } else if (current === 'error') {
      announce(
        host,
        message(host, 'loadError', 'Results could not be loaded'),
        'assertive',
      );
    } else if (
      (previous === 'loading' || previous === 'refreshing') &&
      (current === 'loaded' || current === 'empty')
    ) {
      const n = host.itemCount;
      announce(
        host,
        n
          ? (
              host.a11y?.messages?.resultsLoaded ?? '{n} results loaded'
            ).replace('{n}', String(n))
          : message(host, 'noResults', 'No results'),
      );
    }
  });
}

export function syncAnnouncer(host: AnnounceHost): void {
  install(host);
}

registerDataViewFeatures({ announce: announce, syncAnnouncer: syncAnnouncer });
