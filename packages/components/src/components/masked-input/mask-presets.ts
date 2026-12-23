import { presets } from './mask-preset-catalog.js';

// IPv4 octets are variable width, which a fixed pattern cannot express.
presets['ipv4']!.format = (text, _, caret) => {
  let display = '';
  let rejected = '';
  let position = 0;
  let index = 0;
  for (const char of text) {
    const parts = display.split('.');
    const last = parts.at(-1)!;
    if (/\d/.test(char)) {
      if (Number(last + char) <= 255 && last.length < 3) display += char;
      else if (parts.length < 4) display += `.${char}`;
      else rejected += char;
    } else if (char === '.' && last && parts.length < 4) display += '.';
    else rejected += char;
    index += char.length;
    if (index <= caret) position = display.length;
  }
  return {
    display,
    raw: display.replace(/\./g, ''),
    complete: /^(\d{1,3}\.){3}\d{1,3}$/.test(display),
    rejected,
    caret: position,
  };
};

export { phoneCountry, luhn, cardBrand, formatAmount, convertUnit } from './mask-preset-formats.js';
export { presets, registerMaskPreset, sampleValue } from './mask-preset-catalog.js';
export type { WarMaskedInputPresetContext, WarMaskedInputPreset } from './mask-preset-formats.js';
