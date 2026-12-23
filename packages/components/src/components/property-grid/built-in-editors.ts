/** The types each built-in editor can write. */
export const BUILT_IN: Readonly<Record<string, string>> = {
  text: 'text string number color date multiline',
  multiline: 'text string multiline',
  password: 'text string',
  number: 'number',
  spinner: 'number',
  slider: 'number',
  checkbox: 'boolean',
  select: 'select enum text string number boolean',
  combo: 'text string number select enum',
  radio: 'select enum text string number boolean',
  segmented: 'select enum text string number boolean',
  color: 'color text string',
  date: 'date text string',
};
