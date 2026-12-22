import type * as codeView from '@warlockcode/warui-core/code-view';

/** Tokens per line; lines past the requested end are missing. */
export type LineTokens = readonly (readonly codeView.CodeToken[] | undefined)[];
