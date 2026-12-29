/**
 * The info button of a row and its tooltip. It can be hovered, stays until
 * pointer and focus are gone, and Escape dismisses it (WCAG 1.4.13).
 */
import { html, nothing } from 'lit';
import { guard } from 'lit/directives/guard.js';
import { formatShortText } from './description-focus.js';
import { setTipPosition } from './description-tip.js';
import { getPlainDescription } from './help-text.js';
import { formatPath } from './object-path.js';
import { getDescriptionId } from './row-ids.js';
import type { PropertyRow } from './property-rows.js';
import type { GridContext } from './features/grid.js';

/** A pointer must rest this long to open, and be away this long to close. */
const OPEN_DELAY = 300;
const CLOSE_DELAY = 200;
/** The longest first sentence of a description. */
const SENTENCE = 160;

/** The words up to the first full stop, question or exclamation mark. */
export function formatFirstSentence(words: string): string {
  const sentence = /^[\s\S]*?[.!?](?=\s|$)/.exec(words)?.[0] ?? words;
  return formatShortText(sentence, SENTENCE);
}

/** What the tooltip of a row says; empty for no button. */
function getTipText(context: GridContext, row: PropertyRow): string {
  const { descriptor } = row;
  const { description, tooltip } = descriptor;
  const source = context.host.infoTooltip?.source;
  // Unset: the `tooltip` of the property, else its first sentence.
  if (source === 'tooltip' || (!source && tooltip)) return tooltip ?? '';
  if (!description) return '';
  const words = getPlainDescription(context, description, descriptor);
  return source === 'description' ? words : formatFirstSentence(words);
}

interface OpenTip {
  readonly tip: HTMLElement;
  readonly close: () => void;
}

/** One tooltip at a time on the page. */
let open: OpenTip | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;

function setOpen(
  { emit }: GridContext,
  path: string,
  button: HTMLElement,
): void {
  clearTimeout(timer);
  const tip = button.nextElementSibling as HTMLElement | null;
  if (!tip || open?.tip === tip) return;
  open?.close();
  const listener = new AbortController();
  const close = (): void => {
    listener.abort();
    open = undefined;
    tip.removeAttribute('data-open');
    if (tip.isConnected) tip.hidePopover?.();
    emit('tooltip-close', { path });
  };
  open = { tip, close };
  tip.setAttribute('data-open', '');
  tip.showPopover?.();
  setTipPosition(button, [tip]);
  // On the document: the pointer may be here and the focus anywhere.
  button.ownerDocument.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return;
      if (tip.isConnected) event.preventDefault();
      close();
    },
    { capture: true, signal: listener.signal },
  );
  emit('tooltip-open', { path });
}

/** Closes after a moment, unless the pointer or the focus comes back. */
function setCloseTimer(button: HTMLElement): void {
  clearTimeout(timer);
  const tip = button.nextElementSibling;
  timer = setTimeout(() => {
    if (open?.tip === tip && !button.matches(':focus')) open?.close();
  }, CLOSE_DELAY);
}

/** Opens after the pointer rested on the button. */
function setOpenTimer(
  context: GridContext,
  path: string,
  button: HTMLElement,
): void {
  clearTimeout(timer);
  timer = setTimeout(() => setOpen(context, path, button), OPEN_DELAY);
}

const getTarget = (event: Event) => event.currentTarget as HTMLElement;

/** The tooltip, which the pointer may move onto and stay. */
const renderTip = (id: string, words: string) =>
  html`<span
    class="bubble"
    role="tooltip"
    popover="manual"
    id=${id}
    dir="auto"
    @pointerenter=${() => clearTimeout(timer)}
    @pointerleave=${(event: Event) =>
      setCloseTimer(getTarget(event).previousElementSibling as HTMLElement)}
    >${words}</span
  >`;

function renderButton(
  context: GridContext,
  row: PropertyRow,
  isActive: boolean,
): unknown {
  const words = getTipText(context, row);
  if (!words) return nothing;
  const id = `${getDescriptionId(row)}-tip`;
  const path = formatPath(row.path, context.host.pathSyntax);
  const show = (event: Event) => setOpen(context, path, getTarget(event));
  return html`<button
      type="button"
      part="info"
      class="info"
      tabindex=${isActive ? 0 : -1}
      aria-label=${context.text('propertyGridMoreInfo', { name: row.label })}
      aria-describedby=${id}
      @click=${show}
      @focus=${show}
      @blur=${() => open?.close()}
      @pointerenter=${(event: Event) =>
        setOpenTimer(context, path, getTarget(event))}
      @pointerleave=${(event: Event) => setCloseTimer(getTarget(event))}
    >
      i</button
    >${renderTip(id, words)}`;
}

/** The button and its tooltip, for a row that has something to say. */
export function renderInfoButton(
  context: GridContext,
  row: PropertyRow,
  isActive: boolean,
): unknown {
  const { host } = context;
  if (!host.infoTooltip?.enabled) return nothing;
  const { description, descriptionFormat, tooltip } = row.descriptor;
  return guard(
    [
      row.id,
      row.label,
      isActive,
      description,
      descriptionFormat,
      tooltip,
      host.infoTooltip,
      host.help,
      host.descriptionRenderer,
      context.locale,
    ],
    () => renderButton(context, row, isActive),
  );
}
