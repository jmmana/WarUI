import type {
  WarTextAreaNoteParts,
  WarTextAreaNoteRules,
} from './text-area-patterns-types.js';

// ---------------------------------------------------------------------------
// F05 — Email Composer Helpers
// ---------------------------------------------------------------------------

/** Format quoted email reply for the text area. */
export function formatQuotedEmailReply(quotedText: string): string {
  const trimmed = quotedText.trim();
  if (!trimmed) return '';
  return trimmed
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => (line.startsWith('>') ? line : `> ${line}`))
    .join('\n');
}

/** Format email signature block for the text area. */
export function formatEmailSignatureBlock(signature: string): string {
  const trimmed = signature.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('--')) return trimmed;
  return `-- \n${trimmed}`;
}

/** Extract email body without signature for the text area. */
export function getExtractEmailBodyWithoutSignature(
  text: string,
  signature?: string,
): string {
  let body = text;
  if (signature) {
    const block = formatEmailSignatureBlock(signature);
    if (block && body.includes(block)) {
      body = body.replace(block, '');
    } else if (body.includes(signature.trim())) {
      body = body.replace(signature.trim(), '');
    }
  }
  return body.trim();
}

// ---------------------------------------------------------------------------
// F07 — Notes Auto-Title & Summary Derivation
// ---------------------------------------------------------------------------

function resolveInlineMarkdownForNote(line: string): string {
  return line
    .replace(/^#{1,6}\s+/, '')
    .replace(/^>\s+/, '')
    .replace(/^[-*+]\s+/, '')
    .replace(/^\d+\.\s+/, '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatText(text: string, maxLen: number): string {
  if (maxLen <= 0 || text.length <= maxLen) return text;
  if (maxLen === 1) return '…';
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

/** Derive note parts for the text area. */
export function computeNoteParts(
  text: string,
  rules?:
    | WarTextAreaNoteRules
    | ((text: string) => { title: string; summary: string }),
  fallbackTitle = 'Untitled note',
): WarTextAreaNoteParts {
  if (typeof rules === 'function') {
    const custom = rules(text);
    return {
      title: custom.title || fallbackTitle,
      summary: custom.summary || '',
      body: text,
    };
  }

  const maxTitleLength = rules?.maxTitleLength ?? 80;
  const maxSummaryLength = rules?.maxSummaryLength ?? 160;
  const stripMarkdown = rules?.stripMarkdown ?? true;
  const effectiveFallback = rules?.fallbackTitle ?? fallbackTitle;

  const rawLines = text.replace(/\r\n?/g, '\n').split('\n');
  const firstIdx = rawLines.findIndex((line) => line.trim().length > 0);
  if (firstIdx === -1) {
    return {
      title: effectiveFallback,
      summary: '',
      body: text,
    };
  }

  const rawTitle = rawLines[firstIdx]!.trim();
  const cleanTitle = stripMarkdown
    ? resolveInlineMarkdownForNote(rawTitle)
    : rawTitle;
  const title = formatText(cleanTitle || effectiveFallback, maxTitleLength);

  const summary = getNoteSummary(rawLines, firstIdx, stripMarkdown, maxSummaryLength);

  return {
    title,
    summary,
    body: text,
  };
}

/** Builds the note summary from the lines after the title. */
function getNoteSummary(rawLines: string[], firstIdx: number, stripMarkdown: boolean, maxSummaryLength: number) {
  const restLines = rawLines
    .slice(firstIdx + 1)
    .map((line) => stripMarkdown ? resolveInlineMarkdownForNote(line.trim()) : line.trim()
    )
    .filter(Boolean);

  const summary = formatText(restLines.join(' '), maxSummaryLength);
  return summary;
}
