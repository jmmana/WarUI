/** A structured filter taken from the query, such as `type:doc`. */
export interface QueryToken {
  key: string;
  value: string;
}

export interface TokenDefinition {
  /** Token key, matched case-insensitively. The canonical form is this value. */
  key: string;
  /** Known values. They are suggestions (see {@link suggestTokenValues}); they are not enforced. */
  values?: readonly string[];
  /**
   * Duplicate-key rule. `false` (default): a later token with the same key REPLACES the earlier
   * one. `true`: both are kept and the search source treats same-key tokens as OR.
   */
  multiple?: boolean;
}

/** `space`: a token commits when whitespace follows it. `enter`: tokens commit only on Enter. */
export type TokenTrigger = 'space' | 'enter';

export interface TokenParseOptions {
  tokenDefinitions?: readonly TokenDefinition[];
  /** Also turn `key:value` with an undefined key into a chip. Default `false`. */
  allowUnknownKeys?: boolean;
  /** Default `space`. */
  tokenTrigger?: TokenTrigger;
  /** `false` disables token parsing, for example in go-to-line mode. Default `true`. */
  enabled?: boolean;
}

/** What the search source receives: the free text and the tokens, kept separate. */
export interface ParsedQuery {
  term: string;
  tokens: QueryToken[];
}

export const TOKEN_GROUP_LABEL = 'Active filters';

const KEY = /([\p{L}][\p{L}\p{N}_-]*):/uy;

function isSpace(char: string): boolean {
  return char !== '' && /\s/u.test(char);
}

function wordEnd(text: string, from: number): number {
  let end = from;
  while (end < text.length && !isSpace(text.charAt(end))) end++;
  return end;
}

function findDefinition(
  definitions: readonly TokenDefinition[],
  key: string,
): TokenDefinition | undefined {
  const wanted = key.toLowerCase();
  return definitions.find((d) => d.key.toLowerCase() === wanted);
}

/**
 * Adds a token to a list using the duplicate-key rule. Returns a new list.
 * Without `multiple`, an existing token with the same key is replaced (the new one goes last).
 * With `multiple`, tokens with the same key are kept (OR), except exact duplicates.
 */
export function applyToken(
  list: readonly QueryToken[],
  token: QueryToken,
  definitions: readonly TokenDefinition[] = [],
): QueryToken[] {
  const key = token.key.toLowerCase();
  const same = (t: QueryToken) => t.key.toLowerCase() === key;
  if (findDefinition(definitions, token.key)?.multiple) {
    return list.some((t) => same(t) && t.value === token.value)
      ? [...list]
      : [...list, token];
  }
  return [...list.filter((t) => !same(t)), token];
}

interface ValueRead {
  value: string;
  end: number;
  quoted: boolean;
  /** A quoted value was closed and is followed by whitespace or the end. */
  wellFormed: boolean;
}

function readValue(text: string, from: number): ValueRead {
  if (text.charAt(from) !== '"') {
    const end = wordEnd(text, from);
    return { value: text.slice(from, end), end, quoted: false, wellFormed: true };
  }
  let value = '';
  let at = from + 1;
  while (at < text.length) {
    if (text.charAt(at) === '"') {
      if (text.charAt(at + 1) === '"') {
        value += '"';
        at += 2;
        continue;
      }
      const end = at + 1;
      const boundary = end >= text.length || isSpace(text.charAt(end));
      return { value, end, quoted: true, wellFormed: boundary };
    }
    value += text.charAt(at);
    at++;
  }
  // Unterminated quote: the value runs to the end of the input.
  return { value, end: text.length, quoted: true, wellFormed: true };
}

/**
 * Splits a query into tokens and free text.
 *
 * Grammar: `key:value` at the start of a word. The value is either a run of non-whitespace
 * characters or a double-quoted string (`owner:"Ana Li"`; `""` inside quotes is a literal quote).
 * A value that is empty or starts with `//` (as in `http://`) never forms a token. A candidate
 * commits when whitespace follows it and the trigger is `space`; with `final` (Enter) every
 * candidate commits, including one at the end of the input or with an unterminated quote.
 * Candidates that do not commit stay in `term`.
 */
export function parseQueryTokens(
  query: string,
  options: TokenParseOptions = {},
  final = false,
): ParsedQuery {
  if (options.enabled === false) return { term: query, tokens: [] };
  const definitions = options.tokenDefinitions ?? [];
  const typing = (options.tokenTrigger ?? 'space') === 'space';
  let tokens: QueryToken[] = [];
  const pieces: string[] = [];
  let i = 0;
  while (i < query.length) {
    if (isSpace(query.charAt(i))) {
      i++;
      continue;
    }
    const start = i;
    KEY.lastIndex = i;
    const match = KEY.exec(query);
    const rawKey = match?.[1];
    const definition =
      rawKey === undefined ? undefined : findDefinition(definitions, rawKey);
    if (
      !match ||
      rawKey === undefined ||
      (!definition && !options.allowUnknownKeys)
    ) {
      i = wordEnd(query, i);
      pieces.push(query.slice(start, i));
      continue;
    }
    const read = readValue(query, start + match[0].length);
    const valid =
      read.wellFormed &&
      read.value !== '' &&
      !(!read.quoted && read.value.startsWith('//'));
    if (!valid) {
      i = wordEnd(query, start);
      pieces.push(query.slice(start, i));
      continue;
    }
    const committed = final || (typing && read.end < query.length);
    if (committed) {
      tokens = applyToken(
        tokens,
        { key: definition?.key ?? rawKey.toLowerCase(), value: read.value },
        definitions,
      );
    } else {
      pieces.push(query.slice(start, read.end));
    }
    i = read.end;
  }
  return { term: pieces.join(' '), tokens };
}

/** Values of a definition that start with the typed text (case-insensitive). */
export function suggestTokenValues(
  definition: TokenDefinition,
  partial: string,
): string[] {
  const wanted = partial.toLowerCase();
  return (definition.values ?? []).filter((v) =>
    v.toLowerCase().startsWith(wanted),
  );
}

/** Accessible name of a chip: `<key> <value>, filter`. */
export function tokenLabel(token: QueryToken): string {
  return `${token.key} ${token.value}, filter`;
}

/** Accessible name of a chip's remove button. `{key}` and `{value}` are replaced. */
export function removeTokenLabel(
  token: QueryToken,
  template = 'Remove filter {key} {value}',
): string {
  return template.replace('{key}', token.key).replace('{value}', token.value);
}

export interface QueryTokenModelProps extends TokenParseOptions {
  /** Controlled tokens. `undefined` at construction means uncontrolled. */
  tokens?: readonly QueryToken[];
  /** Fires on a user change with the full next list. Never fires for {@link QueryTokenModel.update}. */
  onTokensChange?: (tokens: readonly QueryToken[]) => void;
  /** Fires before `onTokensChange` when a chip is removed. */
  onTokenRemove?: (token: QueryToken, index: number) => void;
}

export interface QueryTokenModelOptions extends QueryTokenModelProps {
  defaultTokens?: readonly QueryToken[];
}

function sameList(a: readonly QueryToken[], b: readonly QueryToken[]): boolean {
  return (
    a.length === b.length &&
    a.every((t, i) => t.key === b[i]?.key && t.value === b[i]?.value)
  );
}

/**
 * Framework-free chip state. Like the query value, tokens are controlled when `tokens` is given
 * at construction (the host applies `onTokensChange`) and uncontrolled otherwise.
 */
export class QueryTokenModel {
  private props: QueryTokenModelProps;
  private own: readonly QueryToken[];
  private readonly controlled: boolean;

  constructor(options: QueryTokenModelOptions = {}) {
    const { defaultTokens, ...props } = options;
    this.props = props;
    this.controlled = props.tokens !== undefined;
    this.own = [...(props.tokens ?? defaultTokens ?? [])];
  }

  get tokens(): readonly QueryToken[] {
    return this.controlled ? (this.props.tokens ?? []) : this.own;
  }

  get isControlled(): boolean {
    return this.controlled;
  }

  /** Pushes new props from the host. Never emits events. */
  update(next: QueryTokenModelProps): void {
    const defined = Object.fromEntries(
      Object.entries(next).filter(([, value]) => value !== undefined),
    );
    this.props = { ...this.props, ...defined };
  }

  /**
   * Moves committed tokens of `query` into the chips (one `onTokensChange` when the list
   * changed) and returns the text the input should now show. Without a committed token the query
   * is returned unchanged. Pass `final` on Enter.
   */
  commitFromQuery(query: string, final = false): string {
    const parsed = parseQueryTokens(query, this.props, final);
    if (parsed.tokens.length === 0) return query;
    let next: QueryToken[] = [...this.tokens];
    for (const token of parsed.tokens) {
      next = applyToken(next, token, this.props.tokenDefinitions);
    }
    if (!sameList(next, this.tokens)) this.emit(next);
    return parsed.term;
  }

  /** Removes the chip at `index`. Returns `false` for an unknown index (for example a stale one). */
  remove(index: number): boolean {
    const token = this.tokens[index];
    if (token === undefined) return false;
    this.props.onTokenRemove?.(token, index);
    this.emit(this.tokens.filter((_, i) => i !== index));
    return true;
  }

  private emit(next: readonly QueryToken[]): void {
    if (!this.controlled) this.own = next;
    this.props.onTokensChange?.(next);
  }
}