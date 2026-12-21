/* ------------------------------- bidi ------------------------------- */

const RTL_CHAR = /[֐-ࣿיִ-﷿ﹰ-﻿]/;

const LTR_CHAR = /[A-Za-zÀ-ɏͰ-ϿЀ-ӿ]/;


export function detectTextDirection(text: string): 'ltr' | 'rtl' | 'neutral' {
  for (const ch of text) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LTR_CHAR.test(ch)) return 'ltr';
  }
  return 'neutral';
}


const FSI = '⁨';

const PDI = '⁩';

const LRI = '⁦';

const RLI = '⁧';


/** Wraps a member in directional isolates so it cannot reorder its neighbours. */
export function isolateBidi(
  text: string,
  direction: 'auto' | 'ltr' | 'rtl' = 'auto',
): string {
  if (!text) return text;
  if (/[⁦-⁩]/.test(text.charAt(0)) && text.endsWith(PDI)) return text;
  const open = direction === 'ltr' ? LRI : direction === 'rtl' ? RLI : FSI;
  return `${open}${text}${PDI}`;
}


export function needsBidiIsolation(text: string): boolean {
  return RTL_CHAR.test(text) || /[‎‏]/.test(text);
}
