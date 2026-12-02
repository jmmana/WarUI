/** Semantic exposure used when an element is not decorative. */
export interface SemanticRole {
  /** ARIA role such as `separator`, `status` or `img`. */
  role: string;
  /** Accessible name; omitted when empty. */
  label?: string | undefined;
}

/**
 * Synchronises the decorative/semantic pattern on a host element.
 * Decorative: `aria-hidden="true"`, `role="none"` and no name.
 * Semantic: the given role and `aria-label`, without `aria-hidden`.
 * Call it from `updated()`.
 *
 * @param host Element that receives the attributes.
 * @param decorative Whether the element carries no meaning.
 * @param semantic Role and name to expose when not decorative.
 * @example
 * syncDecorative(this, this.decorative, { role: 'separator' });
 */
export function syncDecorative(
  host: HTMLElement,
  decorative: boolean,
  semantic: SemanticRole,
): void {
  if (decorative) {
    host.setAttribute('role', 'none');
    host.setAttribute('aria-hidden', 'true');
    host.removeAttribute('aria-label');
    return;
  }
  host.setAttribute('role', semantic.role);
  host.removeAttribute('aria-hidden');
  const label = semantic.label?.trim();
  if (label) host.setAttribute('aria-label', label);
  else host.removeAttribute('aria-label');
}
