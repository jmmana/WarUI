import {
  collectSyntaxHighlightSpans,
  type WarTextAreaGutterLine,
  computeGutterLines,
} from './text-area-presentation-helpers.js';
import {
  DEFAULT_LARGE_DATA_THRESHOLD,
  windowLineSlice,
} from './text-area-reliability-helpers.js';
import { nothing, html, type TemplateResult } from 'lit';
import { computeActiveLineIndex } from './text-area-a11y-helpers.js';
import { handleCaptureBoundaryError } from './text-area-reliability.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Get syntax highlight data for the text area. @exception default-path */
export function getSyntaxHighlightData(host: WarTextAreaHost): {
  active: boolean;
  spans: ReturnType<typeof collectSyntaxHighlightSpans>['spans'];
} {
  const summary = host.getLargeDataSummary();
  if (summary.summarized && summary.totalChars > DEFAULT_LARGE_DATA_THRESHOLD) {
    return { active: false, spans: [] };
  }
  const targetText = summary.summarized ? summary.previewText : host.value;
  if (
    host.syntaxCache &&
    host.syntaxCache.text === targetText &&
    host.syntaxCache.highlight === host.highlight
  ) {
    return {
      active: host.syntaxCache.active,
      spans: host.syntaxCache.spans,
    };
  }
  try {
    const result = collectSyntaxHighlightSpans(targetText, host.highlight);
    host.syntaxCache = {
      text: targetText,
      highlight: host.highlight,
      active: result.active,
      spans: result.spans,
    };
    return result;
  } catch (err) {
    handleCaptureBoundaryError(host, 'highlight', err);
    return { active: false, spans: [] };
  }
}

/** Render gutter for the text area. @exception default-path */
export function renderGutter(
  host: WarTextAreaHost,
  showLineNumbers: boolean,
): typeof nothing | TemplateResult<1> {
  if (!showLineNumbers) return nothing;
  if (host.lazyParts && !host.isPartsActivated) return nothing;
  const allLines: WarTextAreaGutterLine[] = computeGutterLines(
    host.value,
    host.gutterMarkers,
  );
  const summary = host.getLargeDataSummary();
  const maxGutterLines =
    host.maxPoints && host.maxPoints > 0
      ? Math.min(allLines.length, Math.max(1, Math.floor(host.maxPoints)))
      : 2000;
  const activeLine = computeActiveLineIndex(
    host.value,
    host.selectionStart ?? host.savedSelection?.start ?? 0,
  );
  const lines =
    summary.summarized || allLines.length > maxGutterLines
      ? windowLineSlice(allLines, maxGutterLines, activeLine).items
      : allLines;
  return html`<div part="gutter" class="gutter" aria-hidden="true">
    ${lines.map(
      (line) =>
        html`<div part="gutter-line" class="gutter-line">
          ${
            line.marker
              ? html`<span
                  class=${`gutter-marker tone-${line.marker.tone ?? 'info'}`}
                  title=${line.marker.label ?? nothing}
                  >${line.marker.symbol ?? '●'}</span
                >`
              : nothing
          }
          <span part="line">${host.formatNumber(line.lineNumber)}</span>
        </div>`,
    )}
  </div>`;
}
