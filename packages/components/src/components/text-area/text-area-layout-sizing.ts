import { resolveSendOnEnter } from './text-area-presentation-helpers.js';
import {
  normalizeWrap,
  resolveFontFamily,
  resolveFontSize,
  resolveLineHeight,
  resolveVisibleRows,
  resolveMaxRows,
  parseCssPixels,
  clampDimension,
} from './text-area-helpers.js';
import type { WarTextAreaResizeDetail } from './text-area-event-types.js';
import { isStrictCspActive, syncDynamicStyles } from './text-area-theming.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Tells which built-in pattern the text area uses. */
function resolvePatternFlags(host: WarTextAreaHost) {
  const isChat = host.pattern === 'chat';
  const isCode = host.pattern === 'code';
  const isTicket = host.pattern === 'ticket';
  const isEmail = host.pattern === 'email';
  const isBio = host.pattern === 'bio';
  const isInline = host.pattern === 'inline';
  const isCommentPreview =
    (host.pattern === 'comment' && host.preview !== false) ||
    Boolean(host.preview);
  return { isChat, isCode, isTicket, isEmail, isBio, isInline, isCommentPreview };
}

/** Resolves the sizing, wrap and limit defaults that each pattern applies unless the author set them. */
function resolveBoxDefaults(
  host: WarTextAreaHost,
  flags: ReturnType<typeof resolvePatternFlags>,
) {
  const { isChat, isCode, isTicket, isEmail, isBio } = flags;
  const autoGrow = host.autoGrow || (isChat && !host.isAutoGrowExplicitlySet);
  const rows = isChat && !host.isRowsExplicitlySet ? 1 : host.rows;
  const maxRows =
    isChat && !host.isMaxRowsExplicitlySet && host.maxRows === undefined
      ? 6
      : host.maxRows;
  const sendMode = resolveSendOnEnter(host.sendOnEnter, isChat);
  const effectiveSendMode =
    isEmail && host.sendOnEnter === undefined ? 'mod-enter' : sendMode;
  return {
    autoGrow,
    rows,
    maxRows,
    sendMode: effectiveSendMode,
    ...resolveFieldDefaults(host, flags),
  };
}

/** Resolves the editor, counter, attachment and font defaults that each pattern applies. */
function resolveFieldDefaults(
  host: WarTextAreaHost,
  flags: ReturnType<typeof resolvePatternFlags>,
) {
  const { isCode, isTicket, isBio } = flags;
  const lineNumbers =
    host.lineNumbers || (isCode && !host.isLineNumbersExplicitlySet);
  const wrap =
    isCode && !host.isWrapExplicitlySet ? 'off' : normalizeWrap(host.wrap);
  const copyButton =
    host.copyButton || (isCode && !host.isCopyButtonExplicitlySet);
  const tabBehavior =
    isCode && !host.isTabBehaviorExplicitlySet ? 'indent' : host.tabBehavior;
  const showCount =
    host.showCount || ((isTicket || isBio) && !host.isShowCountExplicitlySet);
  const attachable =
    host.attachable || (isTicket && !host.isAttachableExplicitlySet);
  const fontFamily =
    isCode && !host.isFontFamilyExplicitlySet && !host.fontFamily
      ? 'mono'
      : host.fontFamily;
  const maxLength =
    isBio &&
    !host.isMaxLengthExplicitlySet &&
    host.maxLength === undefined &&
    host.hardLimit === undefined &&
    host.softLimit === undefined
      ? 160
      : host.maxLength;
  return { lineNumbers, wrap, copyButton, tabBehavior, showCount, attachable, fontFamily, maxLength };
}

/** Resolve effective box config for the text area. */
export function resolveEffectiveBoxConfig(host: WarTextAreaHost): {
  autoGrow: boolean;
  rows: number;
  maxRows: number | undefined;
  isChat: boolean;
  isCode: boolean;
  isTicket: boolean;
  isEmail: boolean;
  isBio: boolean;
  isInline: boolean;
  isCommentPreview: boolean;
  lineNumbers: boolean;
  wrap: 'soft' | 'hard' | 'off';
  copyButton: boolean;
  tabBehavior: 'focus' | 'indent';
  showCount: boolean;
  attachable: boolean;
  fontFamily: string;
  maxLength: number | undefined;
  sendMode: ReturnType<typeof resolveSendOnEnter>;
} {
  const flags = resolvePatternFlags(host);
  return { ...flags, ...resolveBoxDefaults(host, flags) };
}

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
  return host.gutterMirror!;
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

/** Sync gutter heights for the text area. */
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

/** Reads the line height and vertical padding in pixels from computed styles, with fallbacks. */
function measureTextMetrics(computed: CSSStyleDeclaration | undefined): {
  lineHeightPx: number;
  verticalPadding: number;
} {
  const rawLineHeight = computed?.lineHeight ?? '';
  const rawFontSize = computed?.fontSize ?? '';
  const fontSizePx =
    rawFontSize.endsWith('px') && Number.parseFloat(rawFontSize) > 0
      ? Number.parseFloat(rawFontSize)
      : 16;
  const lineHeightPx =
    rawLineHeight.endsWith('px') && Number.parseFloat(rawLineHeight) > 0
      ? Number.parseFloat(rawLineHeight)
      : Number.parseFloat(rawLineHeight) > 0
        ? Number.parseFloat(rawLineHeight) * fontSizePx
        : fontSizePx * 1.5;
  const padTop = computed ? Number.parseFloat(computed.paddingTop) || 0 : 8;
  const padBottom = computed
    ? Number.parseFloat(computed.paddingBottom) || 0
    : 8;
  const verticalPadding = padTop + padBottom;
  return { lineHeightPx, verticalPadding };
}

/** Sync auto grow for the text area. */
export function syncAutoGrow(host: WarTextAreaHost): void {
  const textarea = host.textareaElement;
  const box = resolveEffectiveBoxConfig(host);
  if (!textarea || !box.autoGrow) return;

  const visibleRows = resolveVisibleRows(box.rows, host.minRows);
  const maxRows = resolveMaxRows(visibleRows, box.maxRows);

  const view = host.ownerDocument.defaultView;
  const computed = view ? view.getComputedStyle(textarea) : undefined;
  const { lineHeightPx, verticalPadding } = measureTextMetrics(computed);

  const minHeightPx = Math.ceil(visibleRows * lineHeightPx + verticalPadding);
  const maxHeightPx =
    maxRows !== undefined
      ? Math.ceil(maxRows * lineHeightPx + verticalPadding)
      : undefined;

  const scrollX = view?.scrollX ?? 0;
  const scrollY = view?.scrollY ?? 0;
  const strictCsp = isStrictCspActive(host);

  if (!strictCsp) {
    textarea.style.height = 'auto';
  }
  host.perfTracker.layoutReadCount += 1;
  const contentHeight = Math.max(textarea.scrollHeight, minHeightPx);
  const nextHeight =
    maxHeightPx !== undefined
      ? Math.min(contentHeight, maxHeightPx)
      : contentHeight;
  const nextOverflowY: 'auto' | 'hidden' =
    maxHeightPx !== undefined && contentHeight > maxHeightPx
      ? 'auto'
      : 'hidden';

  host.autoGrowHeightPx = nextHeight;
  host.autoGrowOverflowY = nextOverflowY;

  if (strictCsp) {
    textarea.style.removeProperty('height');
    textarea.style.removeProperty('overflow-y');
    syncDynamicStyles(host);
  } else {
    textarea.style.height = `${nextHeight}px`;
    textarea.style.overflowY = nextOverflowY;
  }

  if (view && (view.scrollX !== scrollX || view.scrollY !== scrollY)) {
    view.scrollTo(scrollX, scrollY);
  }
}

/** Apply manual dimensions for the text area. */
export function applyManualDimensions(
  host: WarTextAreaHost,
  width: number | undefined,
  height: number | undefined,
): void {
  const minW = parseCssPixels(host.minWidth);
  const maxW = parseCssPixels(host.maxWidth);
  const minH = parseCssPixels(host.minHeight);
  const maxH = parseCssPixels(host.maxHeight);

  const nextWidth =
    width !== undefined
      ? clampDimension(width, minW ?? 80, maxW)
      : host.manualWidth;
  const nextHeight =
    height !== undefined
      ? clampDimension(height, minH ?? 48, maxH)
      : host.manualHeight;

  host.manualWidth = nextWidth;
  host.manualHeight = nextHeight;

  const textarea = host.textareaElement;
  const rect = textarea?.getBoundingClientRect();
  host.emit<WarTextAreaResizeDetail>('text-area-resize', {
    width: Math.round(nextWidth ?? rect?.width ?? 0),
    height: Math.round(nextHeight ?? rect?.height ?? 0),
  });
}
