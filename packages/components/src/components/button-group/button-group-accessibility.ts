import type { ButtonGroupHost } from './button-group-host.js';
import {
  resolveExternalIds,
  type ButtonGroupKeyBinding,
  keymap as getKeymap,
  type ButtonGroupPointerAlternative,
  keyboardAlternatives as getKeyboardAlternatives,
  changeSummary as computeChangeSummary,
  type ButtonGroupTextFormat,
  describe as describeSnapshot,
  type ButtonGroupA11yMessages,
  type ButtonGroupA11ySnapshot,
} from './button-group-a11y.js';
import { buttons } from './button-group-layout-state.js';
import { current } from './button-group-value-queries.js';
import { text } from './button-group-slot-content.js';
import { serialize, sameValue } from './group-selection.js';

/** Computes accessibleName for WarButtonGroup. */
export function accessibleName(host: ButtonGroupHost): string {
  return (
    host.label.trim() ||
    host.getAttribute('aria-label')?.trim() ||
    resolveExternalIds(
      host.ownerDocument,
      host.getAttribute('aria-labelledby'),
    ) ||
    host.getAttribute('title')?.trim() ||
    ''
  );
}
/** Computes keymap for WarButtonGroup. */
export function keymap(
  host: ButtonGroupHost,
): readonly ButtonGroupKeyBinding[] {
  const buttons = host.buttons();
  return getKeymap(
    {
      orientation: host.axis === 'y' ? 'vertical' : 'horizontal',
      hasMenu: host.hasMenuContent || host.overflow === 'menu',
      hasTooltip: buttons.some((button) => button.hasAttribute('tooltip')),
      hasRepeat: buttons.some((button) => button.hasAttribute('repeat')),
    },
    host.a11yMessages(),
  );
}
/** Computes keyboardAlternatives for WarButtonGroup. */
export function keyboardAlternatives(
  host: ButtonGroupHost,
): readonly ButtonGroupPointerAlternative[] {
  const buttons = host.buttons();
  return getKeyboardAlternatives({
    hasTooltip:
      buttons.some((button) => button.hasAttribute('tooltip')) || host.iconOnly,
    hasRepeat: buttons.some((button) => button.hasAttribute('repeat')),
    hasMenu: host.hasMenuContent || host.overflow === 'menu',
    hasConfirm: buttons.some((button) => button.hasAttribute('confirm')),
  });
}
/** Computes changeSummary for WarButtonGroup. */
export function changeSummary(host: ButtonGroupHost): string {
  const current = host.captureA11ySnapshot();
  const base = host.baselineSnapshot ?? current;
  return computeChangeSummary(base, current, host.a11yMessages());
}
/** Executes describe for WarButtonGroup. */
export function describe(
  host: ButtonGroupHost,
  format: ButtonGroupTextFormat = 'summary',
): string {
  return describeSnapshot(
    host.captureA11ySnapshot(),
    format,
    host.a11yMessages(),
  );
}
/** Executes describeChanges for WarButtonGroup. */
export function describeChanges(
  host: ButtonGroupHost,
  announce = true,
): string {
  const current = host.captureA11ySnapshot();
  const base = host.baselineSnapshot ?? current;
  const summary = computeChangeSummary(base, current, host.a11yMessages());
  host.baselineSnapshot = current;
  if (announce) host.announce(summary, { level: 'minimal' });
  host.emit('button-group-change-summary', { summary });
  return summary;
}
/** Executes announce for WarButtonGroup. */
export function announce(
  host: ButtonGroupHost,
  message: string,
  options: {
    immediate?: boolean;
    level?: 'minimal' | 'normal' | 'verbose';
  } = {},
): void {
  const text = message.trim();
  if (!text || host.announceLevel === 'off') return;
  const level = options.level ?? 'normal';
  const rank = { off: 0, minimal: 1, normal: 2, verbose: 3 } as const;
  if (rank[level] > rank[host.announceLevel]) return;
  if (!host.announcementQueue.includes(text)) {
    host.announcementQueue.push(text);
  }
  if (options.immediate) {
    clearTimeout(host.announcementTimer);
    host.flushAnnouncements();
    return;
  }
  clearTimeout(host.announcementTimer);
  host.announcementTimer = setTimeout(() => host.flushAnnouncements(), 150);
}
/** Executes flushAnnouncements for WarButtonGroup. */
export function flushAnnouncements(host: ButtonGroupHost): void {
  host.announcementTimer = undefined;
  if (host.announcementQueue.length === 0) return;
  const message = host.announcementQueue.join('. ');
  host.announcementQueue = [];
  host.liveMessage = message;
  host.emit('button-group-announce', { message, level: host.announceLevel });
}
/** Executes prefersReducedMotion for WarButtonGroup. */
export function prefersReducedMotion(
  host: ButtonGroupHost,
  view: (Window & typeof globalThis) | null,
): boolean {
  if (host.motion === 'reduce') return true;
  if (host.motion === 'full') return false;
  return (
    view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  );
}
/** Executes a11yMessages for WarButtonGroup. */
export function a11yMessages(
  host: ButtonGroupHost,
): Partial<ButtonGroupA11yMessages> {
  return {
    noButtons: host.localize.message('buttonGroupNoButtons'),
    noneSelected: host.localize.message('buttonGroupNoneSelected'),
    readOnly: host.localize.message('readOnly'),
    noChanges: host.localize.message('buttonGroupNoChanges'),
    nowDisabled: host.localize.message('buttonGroupNowDisabled'),
    nowEnabled: host.localize.message('buttonGroupNowEnabled'),
    keyNext: host.localize.message('buttonGroupKeyNext'),
    keyPrev: host.localize.message('buttonGroupKeyPrev'),
    keyFirst: host.localize.message('buttonGroupKeyFirst'),
    keyLast: host.localize.message('buttonGroupKeyLast'),
    keyActivate: host.localize.message('buttonGroupKeyActivate'),
    keyDismiss: host.localize.message('buttonGroupKeyDismiss'),
    keyOpenMenu: host.localize.message('buttonGroupKeyOpenMenu'),
    keyShowTooltip: host.localize.message('buttonGroupKeyShowTooltip'),
  };
}
/** Executes captureA11ySnapshot for WarButtonGroup. */
export function captureA11ySnapshot(
  host: ButtonGroupHost,
): ButtonGroupA11ySnapshot {
  const visible = host.visibleButtons();
  const picked = host.mode === 'action' ? [] : host.current();
  return {
    label: host.accessibleName,
    mode: host.mode,
    disabled: host.disabled || host.disabledByForm,
    readOnly: host.readOnly,
    items: visible.map((button, index) => {
      const value = host.buttonValue(button);
      const pressedAttr = button.getAttribute('pressed');
      return {
        label: host.text(button),
        value: serialize(value),
        selected:
          host.mode !== 'action' &&
          !host.isLink(button) &&
          picked.some((item) => sameValue(item, value)),
        ...(host.mode === 'action' && pressedAttr !== null
          ? { pressed: pressedAttr !== 'false' }
          : {}),
        disabled:
          host.disabled ||
          host.disabledByForm ||
          button.hasAttribute('disabled') ||
          button.hasAttribute('soft-disabled'),
        loading: host.loading || button.hasAttribute('loading'),
        badge: host.formatBadge(button),
        position: index + 1,
        size: visible.length,
        section: button.hasAttribute('data-group-section'),
      };
    }),
  };
}
