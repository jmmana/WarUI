import { normalizeWrap } from './text-area-helpers.js';
import { resolveFontFamily, resolveFontSize, resolveLineHeight } from './text-area-field-normalize.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Creates the hidden mirror element used to measure wrapped line heights. */
function ensureGutterMirror(host: WarTextAreaHost): HTMLElement {
  if (!host.gutterMirror) {
    const mirror = host.ownerDocument.createElement('div');
    mirror.setAttribute('aria-hidden', 'true');
    mirror.style.position = 'fixed';
    mirror.style.insetBlockStart = '-9999px';
    mirror.style.insetInlineStart = '-9999px';
    mirror.style.visibility = 'hidden';
    mirror.style.pointerEvents = 'none';
    mirror.style.whiteSpace = 'pre-wrap';
    mirror.style.overflowWrap = 'anywhere';
    mirror.style.wordBreak = 'break-word';
    mirror.style.boxSizing = 'content-box'; host.shadowRoot?.append(mirror); host.gutterMirror = mirror;
  }
  return host.gutterMirror;
}

/** Fills the mirror with one probe per visible line and returns the probes. */
function fillGutterProbes(
  host: WarTextAreaHost,
  mirror: HTMLElement,
  rowCount: number,
): HTMLElement[] {
  const summary = host.getLargeDataSummary();
  const rawLines = summary.summarized
    ? summary.previewText.split(/\r\n|\r|\n/)
    : host.value
      ? host.value.split(/\r\n|\r|\n/)
      : [''];
  const lines = rawLines.slice(0, rowCount);
  mirror.textContent = '';
  const probes: HTMLElement[] = [];
  for (const line of lines) {
    const div = host.ownerDocument.createElement('div');
    div.textContent = line || '\u200b';
    mirror.append(div);
    probes.push(div);
  }
  return probes;
}

/** Sync gutter heights for the text area. @exception default-path */
export function syncGutterHeights(host: WarTextAreaHost): void {
  if (!host.lineNumbers) return;
  const textarea = host.textareaElement;
  const gutter = host.gutterElement;
  if (!textarea || !gutter) return;
  const rows = Array.from(
    gutter.querySelectorAll<HTMLElement>('.gutter-line'));
  if (rows.length === 0) return;

  const wrapMode = normalizeWrap(host.wrap); host.perfTracker.layoutReadCount += 1;
  const taWidth = textarea.clientWidth;
  if (wrapMode === 'off' || taWidth <= 0) {
    for (const row of rows) row.style.blockSize = '';
    return;
  }

  const view = host.ownerDocument.defaultView;
  const computed = view ? view.getComputedStyle(textarea) : undefined;
  const padLeft = computed ? Number.parseFloat(computed.paddingLeft) || 0 : 0;
  const padRight = computed ? Number.parseFloat(computed.paddingRight) || 0 : 0;
  const innerWidth = taWidth - padLeft - padRight;
  if (innerWidth <= 0) {
    for (const row of rows) row.style.blockSize = '';
    return;
  }

  const mirror = ensureGutterMirror(host);
  mirror.style.inlineSize = `${innerWidth}px`;
  mirror.style.fontFamily = computed?.fontFamily || resolveFontFamily(host.fontFamily);
  mirror.style.fontSize = computed?.fontSize || resolveFontSize(host.fontSize || host.size);
  mirror.style.lineHeight = computed?.lineHeight || resolveLineHeight(host.lineHeight);

  const probes = fillGutterProbes(host, mirror, rows.length);

  const measuredHeights: number[] = [];
  for (let i = 0; i < rows.length; i += 1) {
    measuredHeights.push(probes[i]?.getBoundingClientRect().height ?? 0);
  } host.perfTracker.layoutReadCount += 1;
  for (let i = 0; i < rows.length; i += 1) {
    const h = measuredHeights[i] ?? 0;
    rows[i]!.style.blockSize = h > 0 ? `${h}px` : '';
  }
}
