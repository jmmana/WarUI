import { html, nothing, type TemplateResult } from 'lit';

/** Everything an option template receives. */
export interface AutoCompleteOptionContext<T = unknown> {
  item: T;
  label: string;
  index: number;
  active: boolean;
  selected: boolean;
  disabled: boolean;
  query: string;
  /** Label as nodes with the matched ranges wrapped in `<mark part="match">`. */
  highlight: unknown;
}

export interface AutoCompleteGroupContext {
  key: string;
  label: string;
  count: number;
  total: number;
}

/** Splits `text` into plain and highlighted pieces for the given ranges (text-safe). */
export function autoCompleteHighlightText(
  text: string,
  ranges: readonly (readonly [number, number])[],
): unknown {
  const parts: unknown[] = [];
  let at = 0;
  for (const [start, end] of [...ranges].sort((a, b) => a[0] - b[0])) {
    if (start < at || end <= start) continue;
    parts.push(text.slice(at, start));
    parts.push(html`<mark part="match">${text.slice(start, end)}</mark>`);
    at = end;
  }
  parts.push(text.slice(at));
  return parts;
}

/** Ranges of every case-insensitive occurrence of `query` in `text`. */
export function autoCompleteFindRanges(
  text: string,
  query: string,
): [number, number][] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const hay = text.toLowerCase();
  const out: [number, number][] = [];
  for (
    let i = hay.indexOf(needle);
    i >= 0;
    i = hay.indexOf(needle, i + needle.length)
  )
    out.push([i, i + needle.length]);
  return out;
}

/** Up to two initials of a name. */
export function autoCompleteInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? '';
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? '') : '';
  return (first + last).toUpperCase();
}

/** Deterministic palette slot (0-7) of a name; the stylesheet maps slots to theme tokens. */
export function autoCompleteAvatarSlot(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 8;
}

/** An avatar: the image, or initials when there is no image or it fails to load. */
export function autoCompleteAvatar(
  name: string,
  src: string | undefined,
  shape: 'circle' | 'square' = 'circle',
): TemplateResult {
  const fallback = (el: Event): void => {
    const img = el.target as HTMLElement;
    const holder = img.parentElement;
    img.remove();
    if (holder) holder.textContent = autoCompleteInitials(name);
  };
  return html`<span
    part=${`avatar avatar-${shape} avatar-slot-${autoCompleteAvatarSlot(name)}`}
    aria-hidden="true"
    >${
      src
        ? html`<img part="avatar-image" alt="" src=${src} @error=${fallback} />`
        : autoCompleteInitials(name)
    }</span
  >`;
}

/** The checkmark shown for the selected option. */
export const autoCompleteSelectedMark = (): TemplateResult =>
  html`<span part="selected-indicator" aria-hidden="true">✓</span>`;

export { nothing as autoCompleteNothing };
