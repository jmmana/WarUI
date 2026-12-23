import type * as Formatting from './features/formatting.js';
import { joinParts, mergeBurst } from './backdrop-a11y.js';
import { stackSize } from './backdrop-stack.js';
import type { BackdropHost } from './backdrop-host.js';
import { getBackdropInternals } from './backdrop-internals.js';
import type { WarBackdrop } from './war-backdrop.js';
import './backdrop-visibility.js';
import { applyLater } from './backdrop-motion.js';

/** Executes t for WarBackdrop. */
export function getT(host: BackdropHost, key: string, values?: Record<string, string | number>): string {
  const fmt = host.feature<typeof Formatting>('formatting');
  if (fmt)
    return fmt.formatMessage(host as unknown as WarBackdrop, host.i18n.locale, key, values, (k, v) =>
      host.i18n.message(k, v),
    );
  return host.i18n.message(key, values);
}

/** Executes num for WarBackdrop. */
export function getNum(host: BackdropHost, value: number, percent = false): string {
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
export function getEta(host: BackdropHost): string {
  return (
    host.feature<typeof Formatting>('formatting')?.formatEta(
      host as unknown as WarBackdrop,
      host.i18n.locale,
      (k, v) => getT(host, k, v),
    ) ?? ''
  );
}

/** Executes short for WarBackdrop. */
export function getShort(host: BackdropHost, label: string): string {
  return (
    host.feature<typeof Formatting>('formatting')?.shorten(
      host as unknown as WarBackdrop,
      host.i18n.locale,
      label,
    ) ?? label
  );
}

/** Executes say for WarBackdrop. */
export function applySay(host: BackdropHost, text: string): void {
  const internals = getBackdropInternals(host);
  if (host.verbosity === 'off' || !text) return;
  internals.burst.push(text);
  applyLater(host, 
    'burst',
    () => {
      emitValue(host, mergeBurst(internals.burst));
      internals.burst = [];
    },
    150,
  );
}

/** Executes note for WarBackdrop. */
export function applyNote(host: BackdropHost, text: string): void {
  const internals = getBackdropInternals(host);
  internals.changes.push(text);
  if (internals.changes.length > 20) internals.changes.shift();
}

/** Executes describe for WarBackdrop. */
export function getDescribe(host: BackdropHost): string {
  const steps = Array.isArray(host.steps)
    ? host.steps
    : typeof host.steps === 'string'
      ? host.steps.split(',')
      : [];
  return joinParts([
    host.label,
    getT(host, 'backdropState', {
      state: getT(host, 
        host.visible ? 'backdropStateShown' : 'backdropStateHidden',
      ),
    }),
    host.layerPosition
      ? getT(host, 'backdropPosition', {
          position: host.layerPosition,
          size: stackSize(host.ownerDocument),
        })
      : undefined,
    host.message,
    host.detail,
    typeof host.shownProgress === 'number'
      ? getT(host, 'backdropProgress', {
          value: getNum(host, Math.round(host.shownProgress)),
        })
      : undefined,
    steps.length
      ? getT(host, 'backdropStepOf', {
          step: getNum(host, host.step + 1),
          total: getNum(host, steps.length),
        })
      : undefined,
    host.description,
  ]);
}

/** Executes describeChanges for WarBackdrop. */
export function getDescribeChanges(host: BackdropHost): string {
  const internals = getBackdropInternals(host);
  const label = host.label ?? '';
  const summary = internals.changes.length
    ? getT(host, 'backdropChanges', { label, changes: internals.changes.join(', ') })
    : getT(host, 'backdropNoChanges', { label });
  internals.changes = [];
  host.emit('change-summary', { summary });
  return summary;
}

/** Executes announce for WarBackdrop. */
export function emitValue(host: BackdropHost, text: string): void {
  const internals = getBackdropInternals(host);
  if (text === internals.lastAnnounced) return;
  internals.lastAnnounced = text;
  host.liveText = text;
}
