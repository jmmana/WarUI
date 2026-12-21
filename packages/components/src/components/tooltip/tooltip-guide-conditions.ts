import { joinHelp, numberOr } from './tooltip-guide-state.js';
import { type TooltipGuideHost, getTooltipGuideInternals } from './tooltip-guide-internals.js';
import { closeGuide, handleShowRequest } from './tooltip-guide-steps.js';

/** Runs the joinHelp step of the guide. */
export function syncHelpGroup(host: TooltipGuideHost): void {
  const internals = getTooltipGuideInternals(host);
    if (internals.help && internals.joinedGroup === host.helpGroup) return;
    const requested = host.helpMode;
    internals.help?.leave();
    internals.joinedGroup = host.helpGroup;
    internals.help = joinHelp(
      host.ownerDocument,
      host.helpGroup,
      (enabled, owner) => {
        const changed = host.helpMode !== enabled;
        host.helpMode = enabled;
        internals.helpOwner = owner;
        if (changed) {
          if (enabled)
            internals.announce = internals.localize.message('tooltipGuideMode');
          else if (internals.cause === 'help') closeGuide(host, 'help');
          host.emit('guide-help-mode', { enabled });
        }
        host.requestUpdate();
      },
    );
    if (requested) internals.help.set(true);
  }

/** Runs the syncConditionTracking step of the guide. */
export function syncConditionTracking(host: TooltipGuideHost): void {
  const internals = getTooltipGuideInternals(host);
    clearTimeout(internals.idleTimer);
    internals.conditions?.abort();
    internals.conditionCount = internals.conditionShows = 0;
    internals.conditionLast = -Infinity;
    if (!host.when || !host.isConnected) return;
    const signal = (internals.conditions = new AbortController()).signal;
    const doc = host.ownerDocument;
    const eventName = host.when.event;
    if (eventName && /^[\w:-]+$/.test(eventName)) {
      doc.addEventListener(eventName, () => host.signal(eventName), { signal });
    }
    if (typeof host.when.idle === 'number') {
      for (const name of ['pointerdown', 'keydown', 'input']) {
        doc.addEventListener(name, internals.handleConditionSchedule, {
          signal,
          capture: true,
        });
      }
      handleConditionSchedule(host);
    }
  }

/** Runs the handleConditionSchedule step of the guide. */
export function handleConditionSchedule(host: TooltipGuideHost): void {
  const internals = getTooltipGuideInternals(host);
    clearTimeout(internals.idleTimer);
    const condition = host.when;
    if (
      !condition ||
      internals.visible ||
      internals.pending ||
      internals.conditionShows >= numberOr(condition.limit, 1) ||
      (condition.event &&
        internals.conditionCount < numberOr(condition.count, 1, 1))
    )
      return;
    const delay =
      typeof condition.idle === 'number' ? numberOr(condition.idle, 0) : 0;
    const cooldown = Math.max(
      0,
      internals.conditionLast + numberOr(condition.cooldown, 0) - Date.now(),
    );
    const wait = Math.min(2_147_483_647, Math.max(delay, cooldown));
    if (wait)
      internals.idleTimer = setTimeout(() => {
        void handleShowRequest(host, 'condition');
      }, wait);
    else void handleShowRequest(host, 'condition');
  }
