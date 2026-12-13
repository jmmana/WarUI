import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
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
export function scrollToIndex(host: IndexHost, letter: string): boolean {
  const entry = letters(host).find((l) => l.letter === letter);
  if (!entry?.group) return false;
  const group = entry.group;
  if (
    host.groupOptions?.indexJumpExpands !== false &&
    dataViewFeatures.isGroupCollapsed?.(host, group)
  )
    dataViewFeatures.setGroupsExpanded?.(host as never, [group], true, 'api');
  host.emit('index-jump', { letter, key: group.key });
  const target = host.shadowRoot?.querySelector<HTMLElement>(
    `[part="group-header"][data-key="${CSS.escape(group.key)}"]`,
  );
  target?.scrollIntoView?.({ block: 'start' });
  return true;
}

export function renderIndexBar(
  host: IndexHost,
): TemplateResult | typeof nothing {
  const config = host.groupOptions?.indexBar;
  if (!config) return nothing;
  const entries = letters(host);
  const bar = config === true ? {} : config;
  return html`<nav
    part="index-bar"
    aria-label="Index"
    data-position=${bar.position ?? 'end'}
  >
    ${entries.map(
      ({ letter, group }) =>
        html`<button
          type="button"
          part="index-letter"
          aria-disabled=${group ? 'false' : 'true'}
          tabindex=${group ? '0' : '-1'}
          @click=${() => group && scrollToIndex(host, letter)}
        >
          ${letter}
        </button>`,
    )}
  </nav>`;
}

registerDataViewFeatures({ renderIndexBar, scrollToIndex });
