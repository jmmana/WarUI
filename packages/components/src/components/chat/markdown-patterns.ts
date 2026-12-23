export const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*)[^`]*$/;

export const HEADING = /^ {0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/;

export const HR = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/;

export const ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;

export const DELIM = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;


export const LONG_LINE = 4096;


/** Lines this long are never block syntax; skipping the regexes keeps huge inputs linear. */
export const isBlockStart = (line: string) =>
  line.length <= LONG_LINE &&
  (FENCE.test(line) ||
    HEADING.test(line) ||
    HR.test(line) ||
    /^ {0,3}>/.test(line) ||
    ITEM.test(line));
