import type { WarTextBoxMessages } from './text-box-types.js';

/** Application wide validation messages, replaced by `WarValidation.setGlobalMessages`. */
export const textBoxGlobals: { messages: WarTextBoxMessages } = { messages: {} };

/** Counter that gives every text box a unique id. */
export const textBoxSequence = { value: 0 };
