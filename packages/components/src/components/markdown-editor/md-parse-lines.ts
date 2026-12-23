export const FENCE = /^( {0,3})(`{3,}|~{3,})\s*(.*)$/;

export const ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;

export const HR = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;

export const ITEM = /^( {0,3})([-*+]|\d{1,9}[.)])( +|\t|$)(.*)$/;

export const DELIM = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;

export const HTMLSTART =
  /^ {0,3}<(?:\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^>]*)?\/?>|!--)/;

export const REFDEF =
  /^ {0,3}\[([^\]^][^\]]*)\]:\s*(\S+)(?:\s+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))?\s*$/;

export const FOOTDEF = /^ {0,3}\[\^([^\]\s]+)\]:\s?(.*)$/;

export const ABBRDEF = /^ {0,3}\*\[([^\]]+)\]:\s*(.+)$/;

/** Expands leading tabs to spaces on 4-column tab stops. */
export const formatTabs = (line: string): string => {
  if (!line.includes('\t')) return line;
  let out = '';
  let col = 0;
  let isLead = true;
  for (const ch of line) {
    if (ch === '\t' && isLead) {
      const n = 4 - (col % 4);
      out += ' '.repeat(n);
      col += n;
    } else {
      if (ch !== ' ') isLead = false;
      out += ch;
      col++;
    }
  }
  return out;
};

/** Counts the leading spaces of a line. */
export const getIndent = (line: string): number => /^ */.exec(line)![0].length;

/** True when a line has only whitespace. */
export const isBlank = (line: string): boolean => line.trim() === '';
