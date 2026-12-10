const FSI = '\u2068';
const PDI = '\u2069';
const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/u;
const LTR = /[A-Za-z\u00c0-\u024f\u0370-\u03ff\u0400-\u04ff]/u;

/** Direction of the first strong character: 'rtl', 'ltr' or 'auto' when there is none. */
export function detectTextDirection(text: string): 'ltr' | 'rtl' | 'auto' {
  for (const ch of text) {
    if (RTL.test(ch)) return 'rtl';
    if (LTR.test(ch)) return 'ltr';
  }
  return 'auto';
}

/** Wraps user text in first-strong isolates so it cannot reorder the text around it. */
export function isolateBidi(text: string): string {
  return text === ''
    ? text
    : `${FSI}${text.replaceAll(FSI, '').replaceAll(PDI, '')}${PDI}`;
}

/** Applies dir="auto" and unicode-bidi isolation to a cell element. */
export function applyCellDirection(element: HTMLElement, text: string): void {
  element.setAttribute('dir', 'auto');
  element.dataset.textDirection = detectTextDirection(text);
}
