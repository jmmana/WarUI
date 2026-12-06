import { css, unsafeCSS, type CSSResult } from 'lit';

/** Elements that take keyboard focus. */
const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,war-button,[tabindex]:not([tabindex^="-"]),[contenteditable="true"]';

/** Politeness levels of the live region. */
export const POLITENESS = ['polite', 'assertive', 'off'] as const;

/** Values of the `forced-colors` simulation switch. */
export const FORCED_COLORS = ['auto', 'on', 'off'] as const;

/** True when the node is rendered (not inside a `hidden` ancestor in the same tree). */
function shown(node: Element): boolean {
  for (let el: Element | null = node; el; el = el.parentElement)
    if (el.hasAttribute('hidden')) return false;
  return true;
}

/** Focusable elements among the given roots and their descendants, in document order. */
export function focusablesIn(roots: Iterable<Element>): HTMLElement[] {
  const found: HTMLElement[] = [];
  for (const root of roots) {
    if (root.matches(FOCUSABLE)) found.push(root as HTMLElement);
    found.push(...root.querySelectorAll<HTMLElement>(FOCUSABLE));
  }
  return found.filter((node) => shown(node) && !node.closest('[inert]'));
}

/** The elements assigned to every slot inside `root`, flattened. */
export function slottedIn(root: Element): Element[] {
  return [...root.querySelectorAll('slot')].flatMap((slot) =>
    slot.assignedElements({ flatten: true }),
  );
}

/** True when `active` is inside `root` or inside one of the elements slotted into it. */
export function containsFocus(
  root: Element,
  active: Element | null | undefined,
): boolean {
  if (!active) return false;
  if (root.contains(active)) return true;
  return slottedIn(root).some((node) => node.contains(active));
}

/** Pixel size of the minimum touch target; 0 disables it. */
export function touchTarget(value: unknown): number {
  const size = Number(value);
  return Number.isFinite(size) ? Math.min(96, Math.max(0, size)) : 44;
}

/** Accessible text of a control: its label or its text content. */
export function nameOf(node: Element): string {
  return (
    node.getAttribute('aria-label') ??
    (node.textContent ?? '').replace(/\s+/g, ' ').trim()
  );
}

type Rule = [state: string, inner: string, declarations: string];
const HIGHLIGHT = 'outline: 2px solid Highlight; outline-offset: 2px;';
const FORCED: Rule[] = [
  [
    '',
    'article',
    'background: Canvas; color: CanvasText; border: 1px solid CanvasText; box-shadow: none; forced-color-adjust: none;',
  ],
  ['', "article:not([data-elevation='0'])", 'border-width: 2px;'],
  ['', 'article[data-selected]', 'border: 3px solid Highlight;'],
  [':focus-visible', '', HIGHLIGHT],
  ["[focus-ring='always']:focus", '', HIGHLIGHT],
  [
    '[disabled]',
    'article',
    'color: GrayText; border-color: GrayText; opacity: 1;',
  ],
  [
    '',
    "[part~='toggle'], [part~='favourite'], [part~='action']",
    'color: ButtonText; background: ButtonFace; border: 1px solid ButtonText;',
  ],
  [
    '',
    "[part~='toggle']:focus-visible, [part~='favourite']:focus-visible, [part~='action']:focus-visible",
    'outline: 2px solid Highlight;',
  ],
  [
    '',
    "[part~='action'][aria-pressed='true'], [part~='action'][aria-checked='true']",
    'background: Highlight; color: HighlightText;',
  ],
  [
    '',
    "[part~='action']:disabled, [part~='action'][aria-disabled='true']",
    'color: GrayText; border-color: GrayText;',
  ],
];

/** The forced-colors rules for hosts matching `scope`: system colours, stronger borders instead of elevation. */
function forcedRules(scope: string): string {
  return FORCED.map(([state, inner, declarations]) => {
    const hosts = inner
      ? inner.split(', ').map((part) => `:host(${scope}${state}) ${part}`)
      : [`:host(${scope}${state})`];
    return `${hosts.join(', ')} { ${declarations} }`;
  }).join('\n');
}

/** Accessibility styles: forced colours (real or simulated with `forced-colors="on"`), reduced motion and touch targets. */
export const accessibilityStyles: CSSResult = css`
  @media (forced-colors: active) {
    ${unsafeCSS(forcedRules(":not([forced-colors='off'])"))}
  }
  ${unsafeCSS(forcedRules("[forced-colors='on']"))}
  @media (prefers-reduced-motion: reduce) {
    :host(:not([respect-reduced-motion='false'])) article {
      transition: opacity 0.15s linear;
    }
    :host(:not([respect-reduced-motion='false'])) [part~='toggle'] span {
      transition: none;
    }
    :host(:not([respect-reduced-motion='false'])[data-updated]) {
      animation: none;
      box-shadow: 0 0 0 3px
        color-mix(in oklch, var(--war-color-primary) 45%, transparent);
    }
  }
  [part~='toggle'],
  [part~='favourite'],
  [part~='action'],
  [part~='action-menu'] {
    min-inline-size: var(--_touch, 0);
    min-block-size: var(--_touch, 0);
  }
  :host(:is([interactive], [selectable], [href])) article {
    min-block-size: var(--_touch, 0);
  }
`;
