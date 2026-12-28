import { setLive } from './announcement.js';
import { handleCausedOpen } from './date-time-picker-keyboard-open.js';
import { resolveViews, viewLadder } from '@warlockcode/warui-core/datetime/period';
import { formatTokens } from '@warlockcode/warui-core/datetime/format';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { handleRules, handleViewConfig } from './date-time-picker-constraints.js';
import { formatTodayWall, getFormatOptions } from './date-time-picker-formatting.js';
import { handleClampWall } from './date-time-picker-time-limits.js';
import { handleChangeView } from './date-time-picker-periods.js';
import { dayProblem, isoDay } from './day-rules.js';

const isApg = (host: DateTimePickerHost): boolean => host.keyboardPattern === 'apg';

/** Keeps a handled key from the parents of the picker. */
function handleConsume(event: KeyboardEvent): true {
  event.preventDefault();
  event.stopPropagation();
  return true;
}

/** Escape closes the popup and goes no further; true when it did. */
export function handlePatternClose(
  host: DateTimePickerHost,
  event: KeyboardEvent,
): boolean {
  if (!isApg(host) || event.key !== 'Escape' || event.defaultPrevented)
    return false;
  // The editor popup has its own Escape, which confirms or cancels.
  if (!host.open || host.display !== 'popup' || host.keepOnEscape || host.editorMode)
    return false;
  handleCausedOpen(host, 'escape', () => host.hide({ reason: 'escape' }));
  // A canceled close leaves the key to the page.
  if (host.open) return false;
  return handleConsume(event);
}

/**
 * Escape steps down to the finer view, Ctrl+ArrowUp up to the coarser one.
 * Ctrl+ArrowUp works with any keyboard pattern.
 */
export function handlePatternView(
  host: DateTimePickerHost,
  event: KeyboardEvent,
  bound = false,
): boolean {
  const down = event.key === 'Escape';
  if (!down && !(event.ctrlKey && event.key === 'ArrowUp')) return false;
  // Outside `apg` only Ctrl+ArrowUp steps, and only while no key binding has it.
  if (!isApg(host) && (down || bound)) return false;
  const ladder = viewLadder(host.mode);
  const { minView, maxView } = resolveViews(host.mode, handleViewConfig(host));
  const at = ladder.indexOf(host.view);
  const to = down ? ladder[at - 1] : ladder[at + 1];
  const limit = ladder.indexOf(down ? minView : maxView);
  if (!to || (down ? at - 1 < limit : at + 1 > limit)) return false;
  handleChangeView(host, to, down ? 'drill-down' : 'drill-up');
  host.pendingFocus = true;
  return handleConsume(event);
}

/** `today` moves the focus to today, or the closest day within the limits. */
export function handlePatternToday(host: DateTimePickerHost): boolean {
  if (!isApg(host)) return false;
  host.goToToday();
  host.cursor = handleClampWall(host, formatTodayWall(host));
  host.emit('focused-date-change', { date: isoDay(host.cursor) });
  return true;
}

/** What to say when a move meets a disabled day or cannot go on. */
function getBlockedText(
  host: DateTimePickerHost,
  before: number,
): string | undefined {
  if (!host.disabledFocusPolicy && !isApg(host)) return undefined;
  if (host.cursor === before)
    return host.getUi('noDateThere', 'No available date in that direction');
  if (host.view === 'day' && dayProblem(host.cursor, handleRules(host)))
    return host.getUi('dateUnavailable', 'Unavailable');
  return undefined;
}

/**
 * Says the result of a move. With `keyboardPattern="apg"` a day move within the
 * month says nothing: the focused cell already reads its date.
 */
export function handleMoveSpeech(
  host: DateTimePickerHost,
  view: string,
  before: number,
): void {
  if (!host.announce) return;
  const blocked = getBlockedText(host, before);
  const text = formatTokens(
    host.cursor,
    view === 'day' && !isApg(host) ? 'EEEE, MMMM d, yyyy' : 'MMMM yyyy',
    getFormatOptions(host),
  );
  if (blocked) setLive(host, 'navigation', blocked);
  else if (!isApg(host) || view !== 'day') setLive(host, 'navigation', text);
  else if (isoDay(before).slice(0, 7) !== isoDay(host.cursor).slice(0, 7))
    setLive(host, 'navigation', text);
}
