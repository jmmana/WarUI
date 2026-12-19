import type {
  WarTextAreaPromptItem,
  WarTextAreaPromptStatus,
  WarTextAreaSmsAnalysis,
  WarTextAreaSmsRules,
} from './text-area-patterns-types.js';

// ---------------------------------------------------------------------------
// F03 — Support Ticket Prompts & Checklist
// ---------------------------------------------------------------------------

/** Evaluate ticket prompts for the text area. */
export function computeTicketPrompts(
  text: string,
  prompts: readonly WarTextAreaPromptItem[],
): readonly WarTextAreaPromptStatus[] {
  const lower = text.toLowerCase();
  return prompts.map((item) => {
    if (typeof item.completed === 'boolean') {
      return { ...item, done: item.completed };
    }
    if (item.match instanceof RegExp) {
      const flags = item.match.flags.replace('g', '');
      const re = new RegExp(item.match.source, flags);
      return { ...item, done: re.test(text) };
    }
    if (typeof item.match === 'string' && item.match) {
      try {
        const re = new RegExp(item.match, 'i');
        return { ...item, done: re.test(text) };
      } catch {
        return { ...item, done: lower.includes(item.match.toLowerCase()) };
      }
    }
    if (item.keywords && item.keywords.length > 0) {
      const done = item.keywords.some((kw) => lower.includes(kw.toLowerCase()));
      return { ...item, done };
    }
    const labelTokens = item.label
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 3);
    const done =
      lower.includes(item.label.toLowerCase()) ||
      (labelTokens.length > 0 &&
        labelTokens.some((tok) => lower.includes(tok)));
    return { ...item, done };
  });
}

// ---------------------------------------------------------------------------
// F04 — SMS Segment & Encoding Calculator (Data-driven rules)
// ---------------------------------------------------------------------------

export const DEFAULT_GSM7_BASIC =
  '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';

export const DEFAULT_GSM7_EXTENDED = '|^€{}[]~\\';

export const DEFAULT_SMS_RULES: Required<WarTextAreaSmsRules> = {
  gsm7Single: 160,
  gsm7Concat: 153,
  ucs2Single: 70,
  ucs2Concat: 67,
  gsm7Charset: DEFAULT_GSM7_BASIC,
  gsm7ExtendedCharset: DEFAULT_GSM7_EXTENDED,
};

/** Counts the GSM-7 units of a text, and tells whether every character fits the GSM-7 charsets. */
function countGsm7Units(
  text: string,
  gsm7Charset: string,
  gsm7ExtendedCharset: string,
): { isGsm7: boolean; gsm7Units: number } {
  let isGsm7 = true;
  let gsm7Units = 0;

  for (const char of text) {
    if (gsm7Charset.includes(char)) {
      gsm7Units += 1;
    } else if (gsm7ExtendedCharset.includes(char)) {
      gsm7Units += 2;
    } else {
      isGsm7 = false;
      break;
    }
  }
  return { isGsm7, gsm7Units };
}

/** Analyze sms text for the text area. */
export function getAnalyzeSmsText(
  text: string,
  rules?: WarTextAreaSmsRules,
): WarTextAreaSmsAnalysis {
  const merged = {
    gsm7Single: rules?.gsm7Single ?? DEFAULT_SMS_RULES.gsm7Single,
    gsm7Concat: rules?.gsm7Concat ?? DEFAULT_SMS_RULES.gsm7Concat,
    ucs2Single: rules?.ucs2Single ?? DEFAULT_SMS_RULES.ucs2Single,
    ucs2Concat: rules?.ucs2Concat ?? DEFAULT_SMS_RULES.ucs2Concat,
    gsm7Charset: rules?.gsm7Charset ?? DEFAULT_SMS_RULES.gsm7Charset,
    gsm7ExtendedCharset:
      rules?.gsm7ExtendedCharset ?? DEFAULT_SMS_RULES.gsm7ExtendedCharset,
  };

  const { isGsm7, gsm7Units } = countGsm7Units(text, merged.gsm7Charset, merged.gsm7ExtendedCharset);

  const encoding: 'gsm7' | 'ucs2' = isGsm7 ? 'gsm7' : 'ucs2';
  const units = isGsm7 ? gsm7Units : text.length;
  const singleLimit = isGsm7 ? merged.gsm7Single : merged.ucs2Single;
  const concatLimit = isGsm7 ? merged.gsm7Concat : merged.ucs2Concat;

  let segments = 0;
  let remaining = singleLimit;
  let perSegmentLimit = singleLimit;

  if (units > 0 && units <= singleLimit) {
    segments = 1;
    remaining = singleLimit - units;
    perSegmentLimit = singleLimit;
  } else if (units > singleLimit) {
    segments = Math.ceil(units / concatLimit);
    remaining = segments * concatLimit - units;
    perSegmentLimit = concatLimit;
  }

  return {
    encoding,
    units,
    segments,
    remaining,
    perSegmentLimit,
    singleLimit,
    encodingSwitched: !isGsm7 && text.length > 0,
  };
}
