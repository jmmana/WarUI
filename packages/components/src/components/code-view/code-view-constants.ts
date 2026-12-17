import * as codeView from '@warlockcode/warui-core/code-view';

export const {
  tokenizeLines,
  resolveLanguage,
  splitLines,
  sanitizeTokens,
  normalizeDiagnostics,
  summarizeDiagnostics,
  parseLineRanges,
  tryFormatSql,
  validate,
  dedent,
  trimBlankLines,
  diffLines,
  findMatches,
  searchLines,
  toMarkdownFence,
  detectLanguage,
  classifyWithSchema,
  stripInvisible,
  applyOverlays,
} = codeView;

export const brandThemes = new Map<string, Record<string, string>>();

export const occurrenceCategory = /^(identifier|qualifier)/;

/** Occurrence key for the code view. */
export const getOccurrenceKey = (text: string): string =>
  text.replace(/^["`[]|["`\]]$/g, '').toLowerCase();

export const rtlChars = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;

export const hostileChars =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁠-⁩؜﻿]/;

export const hostileGlobal =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁠-⁩؜﻿]/g;

export const cssLength =
  /^(?:none|auto|0|\d+(?:\.\d+)?(?:px|rem|em|vh|dvh|svh|vw|%|ch|lh))$/;
