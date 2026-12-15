/** Reference states of a WarPinInput (kept apart so the core never loads the theme module). */
export const PIN_INPUT_STATES = [
  'empty',
  'partial',
  'complete',
  'verifying',
  'success',
  'error',
] as const;
