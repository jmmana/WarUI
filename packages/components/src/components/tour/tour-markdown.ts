
/** Replaces `{name}` and `{name|fallback}` with variables. */
export function fillVariables(
  text: string,
  variables: Record<string, unknown>,
  format: (value: unknown) => string = String,
): string {
  return text.replace(
    /\{(\w+)(?:\|([^}]*))?\}/g,
    (match, name: string, fallback?: string) => {
      const value = variables[name];
      if (value === undefined || value === '') return fallback ?? match;
      return typeof value === 'string' ? value : format(value);
    },
  );
}

export type WarTourToken =
  | { kind: 'text' | 'bold' | 'italic' | 'code'; text: string }
  | { kind: 'link'; text: string; href: string };

export function safeHref(href: string): string {
  return /^(https?:|mailto:|#|\/|\.)/i.test(href.trim()) ? href.trim() : '';
}

/** A tiny markdown subset, returned as data so nothing is parsed as HTML. */
export function parseMarkdown(
  source: string,
): { list: boolean; tokens: WarTourToken[] }[] {
  return source
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      const list = /^\s*[-*]\s+/.test(line);
      const body = list ? line.replace(/^\s*[-*]\s+/, '') : line;
      const tokens: WarTourToken[] = [];
      const pattern =
        /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
      let last = 0;
      for (const match of body.matchAll(pattern)) {
        if (match.index > last)
          tokens.push({ kind: 'text', text: body.slice(last, match.index) });
        if (match[1]) tokens.push({ kind: 'bold', text: match[1] });
        else if (match[2]) tokens.push({ kind: 'italic', text: match[2] });
        else if (match[3]) tokens.push({ kind: 'code', text: match[3] });
        else {
          const href = safeHref(match[5]!);
          tokens.push(
            href
              ? { kind: 'link', text: match[4]!, href }
              : { kind: 'text', text: match[4]! },
          );
        }
        last = match.index + match[0].length;
      }
      if (last < body.length)
        tokens.push({ kind: 'text', text: body.slice(last) });
      return { list, tokens };
    });
}

/** Key cap names adapted to the platform. */
export function keyCaps(keys: readonly string[], mac: boolean): string[] {
  const names: Record<string, string> = mac
    ? { Mod: '⌘', Alt: '⌥', Shift: '⇧', Enter: '↩' }
    : { Mod: 'Ctrl' };
  return keys.map((key) => names[key] ?? key);
}
