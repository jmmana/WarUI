import { accessibleName, isTooltipDev } from './tooltip-accessibility.js';
import { getAnnouncement, getCurrentSnapshot, applyAnnouncementQueue } from './tooltip-announcements.js';
import { applyDescriptionRemoval } from './tooltip-binding.js';
import { getChartText, getDelegateText } from './tooltip-chart-binding.js';
import { formatShortcut } from './tooltip-constants.js';
import { handlePanel } from './tooltip-delegation.js';
import type { TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { templateText, validTemplate, withNumbering } from './tooltip-locale.js';
import { hasTrigger } from './tooltip-opening.js';
import { getEffectiveType, isTruncationRequired } from './tooltip-positioning-state.js';
import { getCustomText, getRuleContent, getShownText, getSpokenText } from './tooltip-text-formatting.js';
import { formatValue, getLanguage } from './tooltip-value-text.js';

/** Picks the tooltip text from the slot, the content sources or the native title. @exception default-path */
function getResolvedText(host: TooltipHost, content: string | undefined): string {
  const internals = getTooltipInternals(host);
  const plain =
    internals.feedback ||
    getChartText(host) ||
    getDelegateText(host) ||
    getRuleContent(host) ||
    internals.asyncContent ||
    handleTemplateText(host) ||
    getCustomText(host) ||
    formatValue(host) ||
    (typeof host.content === 'string' ? host.content.trim() : '');
  const fallback =
    isTruncationRequired(host) && !content
      ? internals.source?.textContent?.trim()
      : undefined;
  const text = content || plain || internals.nativeTitle?.value || fallback || '';
  return text;
}

/** Stores a new text, queues its announcement and emits the content change. @exception default-path */
function applyTextChange(host: TooltipHost, text: string) {
  const internals = getTooltipInternals(host);
  if (text !== internals.text) {
    const previous = internals.text;
    internals.text = text;
    if (internals.visible) applyAnnouncementQueue(host, 'content', getAnnouncement(host));
    queueMicrotask(() => {
      if (host.isConnected && internals.text === text)
        host.emit('content-change', { content: text, previous });
    });
  }
}

/** Draws the text in the panel. @exception default-path */
function applyTextNode(host: TooltipHost, content: string | undefined, text: string) {
  const internals = getTooltipInternals(host);
  const textNode = handlePanel(host)?.querySelector('[data-text]');
  const drawn = content ? '' : getShownText(host, text);
  if (textNode && textNode.textContent !== drawn)
    textNode.textContent = drawn;
  internals.position.syncContent(handlePanel(host));
}

/** Builds the text that describes the trigger to assistive technology. */
function getDescriptionText(host: TooltipHost, text: string): string {
  const internals = getTooltipInternals(host);
  const item = host.group ? host.item() : null;
  const type = getEffectiveType(host);
  const descriptionText = [
    type !== 'default'
      ? `${host.localize.message(`tooltipType${type[0]?.toUpperCase()}${type.slice(1)}`)}.`
      : '',
    host.title.trim(),
    internals.theme.slotText(),
    host.shortcut
      ? `${host.localize.message('tooltipShortcut', { keys: formatShortcut(host.shortcut) })}.`
      : '',
    getSpokenText(host, text),
    item && item.size > 1
      ? host.localize.message('tooltipPosition', {
          position: item.position,
          size: item.size,
        })
      : '',
    host.image ? host.imageAlt.trim() : '',
    internals.rel.summaryText(),
    host.loading || internals.skeleton.active
      ? `${host.localize.message('tooltipLoading')}.`
      : '',
  ]
    .filter(Boolean)
    .join(' ');
  return descriptionText;
}

/** Creates or updates the hidden element that holds the description. */
function applyDescriptionElement(host: TooltipHost, target: HTMLElement, descriptionText: string) {
  const internals = getTooltipInternals(host);
  if (descriptionText && !internals.description) {
    const description = (internals.description =
      host.ownerDocument.createElement('span'));
    description.id = internals.describedId;
    description.hidden = true;
    const root = target.getRootNode();
    (root instanceof ShadowRoot ? root : host.ownerDocument.body).append(
      description,
    );
  }
  if (internals.description && internals.description.textContent !== descriptionText)
    internals.description.textContent = descriptionText;
}

/** Links the field help button to its description. */
function applyFieldDescription(host: TooltipHost, descriptionText: string) {
  const fieldHelp = host.renderRoot.querySelector('[part="field-help"]');
  if (fieldHelp) {
    if (descriptionText)
      fieldHelp.setAttribute('aria-describedby', 'tooltip-field-description');
    else fieldHelp.removeAttribute('aria-describedby');
    let fieldDescription = host.renderRoot.querySelector(
      '#tooltip-field-description',
    );
    if (!fieldDescription) {
      fieldDescription = host.ownerDocument.createElement('span');
      fieldDescription.id = 'tooltip-field-description';
      fieldDescription.setAttribute('hidden', '');
      host.renderRoot.appendChild(fieldDescription);
    }
    fieldDescription.textContent = descriptionText;
  }
}

/** Adds or removes the description id on the trigger. */
function applyDescribedBy(host: TooltipHost, target: HTMLElement, descriptionText: string) {
  const internals = getTooltipInternals(host);
  const current = (target.getAttribute('aria-describedby') ?? '')
    .split(/\s+/)
    .filter(Boolean);
  if (descriptionText && !current.includes(internals.describedId))
    target.setAttribute(
      'aria-describedby',
      [...current, internals.describedId].join(' '),
    );
  else if (!descriptionText && current.includes(internals.describedId))
    applyDescriptionRemoval(host, target);
}

/** Mirrors the open state into aria-expanded on the trigger. */
function applyExpandedState(host: TooltipHost, target: HTMLElement) {
  const internals = getTooltipInternals(host);
  const expanded =
    host.interactive ||
    hasTrigger(host, 'click') ||
    (host.touch === 'tap' && !hasTrigger(host, 'manual'));
  if (expanded) target.setAttribute('aria-expanded', String(internals.visible));
  else if (internals.ariaExpanded === null)
    target.removeAttribute('aria-expanded');
  else target.setAttribute('aria-expanded', internals.ariaExpanded);
}

/** Executes syncText for WarTooltip. @exception default-path */
export function syncText(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  const slot =
    handlePanel(host)?.querySelector<HTMLSlotElement>('slot[name=content]');
  const content = slot
    ?.assignedNodes({ flatten: true })
    .map((node) => node.textContent ?? '')
    .join(' ')
    .trim();
  const text = getResolvedText(host, content);
  applyTextChange(host, text);
  applyTextNode(host, content, text);
  const target = internals.listener;
  if (!target) return;
  if (!internals.described) {
    internals.described = target;
    internals.ariaExpanded = target.getAttribute('aria-expanded');
  }
  syncName(host, target);
  internals.snapshot ??= getCurrentSnapshot(host);
  const descriptionText = getDescriptionText(host, text);
  const alternative = host.renderRoot.querySelector(
    '[part=text-alternative]',
  );
  if (alternative && alternative.textContent !== descriptionText)
    alternative.textContent = descriptionText;
  if (host.pattern === 'feedback') return;
  applyDescriptionElement(host, target, descriptionText);
  applyFieldDescription(host, descriptionText);
  applyDescribedBy(host, target, descriptionText);
  applyExpandedState(host, target);
}

/** Executes syncName for WarTooltip. */
export function syncName(host: TooltipHost, target: HTMLElement): void {
  const internals = getTooltipInternals(host);
  const label = host.accessibleLabel.trim();
  if (internals.labelled && (internals.labelled !== target || !label)) {
    internals.labelled.removeAttribute('aria-label');
    internals.labelled = undefined;
  }
  if (label && (internals.labelled === target || !accessibleName(target))) {
    target.setAttribute('aria-label', label);
    internals.labelled = target;
  }
  if (!accessibleName(target) && !internals.warnedName && isTooltipDev()) {
    internals.warnedName = true;
    console.warn(
      '[war-tooltip] The trigger has no accessible name. Add text, aria-label or the accessible-label attribute.',
    );
  }
}

/** Executes templateText for WarTooltip. @exception default-path */
export function handleTemplateText(host: TooltipHost): string {
  const message = validTemplate(host.messageFormat);
  return message && Number.isFinite(host.value)
    ? templateText(
        message,
        withNumbering(getLanguage(host), host.numberingSystem),
        host.value,
      )
    : '';
}
