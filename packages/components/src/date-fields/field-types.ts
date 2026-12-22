/** One text input of a date or time field. */
export interface DateFieldInput {
  /** Which piece of the value it edits. */
  key: 'value' | 'start' | 'end';
  /** Accessible name when the element has no `label`. */
  label: string;
  /** The committed value as shown to people; `''` when empty. */
  text: string;
  placeholder: string;
}

/** Why a field is not valid: the form flags and the text shown to people. */
export interface DateFieldProblem {
  flags: ValidityStateFlags;
  message: string;
}

/** Text that could not be read, kept on screen while the value stays as it was left. */
export interface DateFieldDraft {
  key: DateFieldInput['key'];
  text: string;
  /** The value the draft belongs to; a new value discards it. */
  value: string;
}
