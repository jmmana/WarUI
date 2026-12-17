import type * as Formatting from './features/formatting.js';
import { joinParts, mergeBurst } from './backdrop-a11y.js';
import { stackSize } from './backdrop-stack.js';
import type { BackdropHost } from './backdrop-host.js';
import { getBackdropInternals } from './backdrop-internals.js';
import type { WarBackdrop } from './war-backdrop.js';
import { state, visible, layerPosition } from './backdrop-visibility.js';
import { later } from './backdrop-motion.js';

/** Executes t for WarBackdrop. */
export function t(host: BackdropHost, key: string, values?: Record<string, string | number>): string {
  const fmt = host.feature<typeof Formatting>('formatting');
  if (fmt)
    return fmt.formatMessage(host as unknown as WarBackdrop, host.i18n.locale, key, values, (k, v) =>
      host.i18n.message(k, v),
    );
  return host.i18n.message(key, values);
}

/** Executes num for WarBackdrop. */
export function num(host: BackdropHost, value: number, percent = false): string {
  const fmt = host.feature<typeof Formatting>('formatting');
  if (fmt) return fmt.formatNumber(host as unknown as WarBackdrop, host.i18n.locale, value, percent);
  return percent ? `${value}%` : String(value);
}

/** Executes setLocale for WarBackdrop. */
export function setLocale(host: BackdropHost, locale: string, direction?: 'ltr' | 'rtl' | 'auto'): void {
  host.locale = locale;
  if (direction) host.textDirection = direction;
}

/** Executes eta for WarBackdrop. */
export function eta(host: BackdropHost): string {
  return (
    host.feature<typeof Formatting>('formatting')?.formatEta(
      host as unknown as WarBackdrop,
      host.i18n.locale,
      (k, v) => t(host, k, v),
    ) ?? ''
  );
}

/** Executes short for WarBackdrop. */
export function short(host: BackdropHost, label: string): string {
  return (
    host.feature<typeof Formatting>('formatting')?.shorten(
      host as unknown as WarBackdrop,
      host.i18n.locale,
      label,
    ) ?? label
  );
}

/** Executes say for WarBackdrop. */
export function say(host: BackdropHost, text: string): void {
  const internals = getBackdropInternals(host);
  if (host.verbosity === 'off' || !text) return;
  internals.burst.push(text);
  later(host, 
    'burst',
    () => {
      announce(host, mergeBurst(internals.burst));
      internals.burst = [];
    },
    150,
  );
}

/** Executes note for WarBackdrop. */
export function note(host: BackdropHost, text: string): void {
  const internals = getBackdropInternals(host);
  internals.changes.push(text);
  if (internals.changes.length > 20) internals.changes.shift();
}

/** Executes describe for WarBackdrop. */
export function describe(host: BackdropHost): string {
  const steps = Array.isArray(host.steps)
    ? host.steps
    : typeof host.steps === 'string'
      ? host.steps.split(',')
      : [];
  return joinParts([
    host.label,
    t(host, 'backdropState', {
      state: t(host, 
        host.visible ? 'backdropStateShown' : 'backdropStateHidden',
      ),
    }),
    host.layerPosition
      ? t(host, 'backdropPosition', {
          position: host.layerPosition,
          size: stackSize(host.ownerDocument),
        })
      : undefined,
    host.message,
    host.detail,
    typeof host.shownProgress === 'number'
      ? t(host, 'backdropProgress', {
          value: num(host, Math.round(host.shownProgress)),
        })
      : undefined,
    steps.length
      ? t(host, 'backdropStepOf', {
          step: num(host, host.step + 1),
          total: num(host, steps.length),
        })
      : undefined,
    host.description,
  ]);
}

/** Executes describeChanges for WarBackdrop. */
export function describeChanges(host: BackdropHost): string {
  const internals = getBackdropInternals(host);
  const label = host.label ?? '';
  const summary = internals.changes.length
    ? t(host, 'backdropChanges', { label, changes: internals.changes.join(', ') })
    : t(host, 'backdropNoChanges', { label });
  internals.changes = [];
  host.emit('change-summary', { summary });
  return summary;
}

/** Executes announce for WarBackdrop. */
export function announce(host: BackdropHost, text: string): void {
  const internals = getBackdropInternals(host);
  if (text === internals.lastAnnounced) return;
  internals.lastAnnounced = text;
  host.liveText = text;
}
