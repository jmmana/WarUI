import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { msg } from './paging-state.js';
import type {
  WarDataViewGroupInfo,
  WarDataViewGroupOptions,
} from './grouping.js';

export interface WarDataViewIndexBarConfig {
  position?: 'start' | 'end' | 'top';
  /** Letters to show, or 'auto' to derive them from the groups. */
  alphabet?: string[] | 'auto';
  /** Locale used for upper-casing and ordering. */
  locale?: string;
  /** Arrow keys pass over letters with no group. Default true. */
  skipEmpty?: boolean;
}
export interface WarDataViewIndexJump {
  letter: string;
  key: string | null;
}

interface IndexHost extends HTMLElement {
  groupOptions?: WarDataViewGroupOptions;
  getGroups(): WarDataViewGroupInfo[];
  expandedGroups?: string[];
  collapsedGroups: string[];
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

function letterOf(
  group: WarDataViewGroupInfo,
  options: WarDataViewGroupOptions | undefined,
  locale?: string,
): string {
  const custom = options?.indexKey?.(group);
  const text = custom ?? group.label;
  return (Array.from(text.trimStart())[0] ?? '').toLocaleUpperCase(locale);
}

function letters(
  host: IndexHost,
): { letter: string; group?: WarDataViewGroupInfo }[] {
  const options = host.groupOptions;
  const config = options?.indexBar;
  if (!config) return [];
  const cfg = config === true ? {} : config;
  const top = host.getGroups().filter((g) => g.level === 0);
  const first = new Map<string, WarDataViewGroupInfo>();
  for (const g of top) {
    const letter = letterOf(g, options, cfg.locale);
    if (letter && !first.has(letter)) first.set(letter, g);
  }
  const alphabet =
    !cfg.alphabet || cfg.alphabet === 'auto'
      ? [...first.keys()].sort((a, b) => a.localeCompare(b, cfg.locale))
      : cfg.alphabet;
  return alphabet.map((letter) => ({ letter, group: first.get(letter) }));
}

/** Jumps to the first group of a letter, expanding it unless indexJumpExpands is false. */
function handleIndexJump(host: IndexHost, letter: string): boolean {
  const entry = letters(host).find((l) => l.letter === letter);
  if (!entry?.group) return false;
  const group = entry.group;
  if (
    host.groupOptions?.indexJumpExpands !== false &&
    dataViewFeatures.isGroupCollapsed?.(host, group)
  )
    dataViewFeatures.setGroupsExpanded?.(host, [group], true, 'api');
  host.emit('index-jump', { letter, key: group.key });
  const target = host.shadowRoot?.querySelector<HTMLElement>(
    `[part="group-header"][data-key="${CSS.escape(group.key)}"]`,
  );
  target?.scrollIntoView?.({ block: 'start' });
  // A virtualized list may not have drawn that header: the row model knows where it is.
  if (!target) dataViewFeatures.scrollToGroupVirtual?.(host, group.keyPath);
  target?.querySelector<HTMLElement>('button, [role="button"]')?.focus({ preventScroll: true });
  return true;
}

/** Arrow keys, Home and End move between the letters that have groups. */
function handleLetterKeys(event: KeyboardEvent, skipEmpty: boolean): void {
  const nav = event.currentTarget as HTMLElement;
  const letters = [...nav.querySelectorAll<HTMLElement>(skipEmpty ? 'button[aria-disabled="false"]' : 'button')];
  const at = letters.indexOf(event.target as HTMLElement);
  const next: Record<string, number> = {
    ArrowUp: at - 1,
    ArrowLeft: at - 1,
    ArrowDown: at + 1,
    ArrowRight: at + 1,
    Home: 0,
    End: letters.length - 1,
  };
  if (!(event.key in next)) return;
  event.preventDefault();
  event.stopPropagation();
  letters[Math.max(0, Math.min(letters.length - 1, next[event.key]!))]?.focus();
}

const tracked = new WeakSet<IndexHost>();

/** Marks the letter of the first group still in view. */
function updateCurrentLetter(host: IndexHost): void {
  const config = host.groupOptions?.indexBar;
  if (!config) return;
  const line = Math.max(0, host.getBoundingClientRect().top) + 2;
  const first = [...(host.shadowRoot?.querySelectorAll<HTMLElement>('[part="group"], [data-virtual]') ?? [])]
    .find((el) => el.getBoundingClientRect().bottom > line);
  const key = first?.dataset['group'] ?? first?.querySelector<HTMLElement>('[part="group-header"]')?.dataset['key'];
  const groups = host.getGroups();
  const path = groups.find((g) => g.key === key)?.keyPath[0];
  const top = groups.find((g) => g.level === 0 && g.keyPath[0] === path);
  const current = top && letterOf(top, host.groupOptions, config === true ? undefined : config.locale);
  for (const button of host.shadowRoot?.querySelectorAll('[part="index-letter"]') ?? [])
    if (button.textContent?.trim() === current) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
}

/** Follows the scroll of the component and of the page. */
function syncCurrentLetter(host: IndexHost): void {
  void (host as { updateComplete?: Promise<unknown> }).updateComplete?.then(() => updateCurrentLetter(host));
  if (tracked.has(host)) return;
  tracked.add(host);
  const onScroll = (): void => {
    if (host.isConnected) return void requestAnimationFrame(() => updateCurrentLetter(host));
    tracked.delete(host);
    host.removeEventListener('scroll', onScroll);
    document.removeEventListener('scroll', onScroll, true);
  };
  host.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
}

/** Draws the letter bar of `groupOptions.indexBar`. */
export function renderIndexBar(
  host: IndexHost,
): TemplateResult | typeof nothing {
  const config = host.groupOptions?.indexBar;
  if (!config) return nothing;
  const entries = letters(host);
  const bar = config === true ? {} : config;
  syncCurrentLetter(host);
  return html`<nav
    part="index-bar"
    aria-label=${msg(host, 'group.index', 'Index')}
    data-position=${bar.position ?? 'end'}
    @keydown=${(event: KeyboardEvent) => handleLetterKeys(event, bar.skipEmpty !== false)}
  >
    ${entries.map(
      ({ letter, group }) =>
        html`<button
          type="button"
          part="index-letter"
          aria-disabled=${group ? 'false' : 'true'}
          tabindex=${group ? '0' : '-1'}
          @click=${() => group && handleIndexJump(host, letter)}
        >
          ${letter}
        </button>`,
    )}
  </nav>`;
}

registerDataViewFeatures({ renderIndexBar, scrollToIndex: handleIndexJump });

export { handleIndexJump as scrollToIndex };
