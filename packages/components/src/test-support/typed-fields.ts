/**
 * The value fields a user types into, and the cases every one of them must pass
 * through each framework binding. A new wrapper with a value must be listed here:
 * the Vue suite fails until it is.
 */
import { expect, test } from 'vitest';

/** Fields the app's value follows key by key. */
export const TYPED_FIELDS = [
  { name: 'WarTextBox', tag: 'war-text-box', module: 'text-box/war-text-box' },
  { name: 'WarTextArea', tag: 'war-text-area', module: 'text-area/war-text-area' },
  { name: 'WarMaskedInput', tag: 'war-masked-input', module: 'masked-input/war-masked-input' },
  { name: 'WarPasswordInput', tag: 'war-password-input', module: 'password-input/war-password-input' },
  { name: 'WarMarkdownEditor', tag: 'war-markdown-editor', module: 'markdown-editor/war-markdown-editor' },
  { name: 'WarCodeEditor', tag: 'war-code-editor', module: 'code-editor/war-code-editor' },
  { name: 'WarInputGroup', tag: 'war-input-group', module: 'input-group/war-input-group' },
] as const;

/** A field of one cell per character: the focus moves as the user types. */
export const CELL_FIELD = { name: 'WarPinInput', tag: 'war-pin-input', module: 'pin-input/war-pin-input' } as const;

export type TypedField = (typeof TYPED_FIELDS)[number] | typeof CELL_FIELD;

/** Fields that tell the app the text when the user leaves them, not key by key. */
const ON_COMMIT: ReadonlySet<string> = new Set(['WarTextArea', 'WarPasswordInput', 'WarCodeEditor', 'WarInputGroup']);

/** Wrappers with a value that is not free text typed key by key, and why. */
export const NOT_TYPED: Readonly<Record<string, string>> = {
  WarAnchor: 'navigation', WarAutocomplete: 'commits a suggestion or, on blur, its own rule',
  WarCascadingSelect: 'picks', WarCheckbox: 'toggle', WarChipGroup: 'picks', WarColorPicker: 'picks',
  WarComboBox: 'commits an option or, on blur, its own rule', WarContextMenu: 'picks',
  WarCurrencyInput: 'number, committed on blur', WarDatePicker: 'date, committed on blur',
  WarDateRangePicker: 'dates, committed on blur', WarDateTimePicker: 'date, committed on blur',
  WarDropdown: 'picks', WarDropdownButton: 'picks', WarFileUploader: 'files', WarFixture: 'test element',
  WarGauge: 'number', WarListBox: 'picks', WarMindMap: 'diagram', WarMonthYearPicker: 'picks', WarMultiSelect: 'picks',
  WarNumericTextBox: 'number, committed on blur', WarPinInput: 'one character per cell, tested as CELL_FIELD',
  WarQueryBuilder: 'query object', WarRadioGroup: 'picks', WarRangeSlider: 'numbers',
  WarRichTextEditor: 'document, tested with the editor', WarSelect: 'picks', WarSignaturePad: 'drawing',
  WarSplitButton: 'picks', WarSpreadsheet: 'grid of cells', WarSwitch: 'toggle', WarTabs: 'picks',
  WarTimePicker: 'time, committed on blur', WarTimeline: 'picks', WarToggleButton: 'toggle',
  WarTransferList: 'picks', WarTreeView: 'picks', WarTriStateCheckbox: 'toggle', WarWorkflowDesigner: 'diagram',
};

/** How the app answers a new value. */
export type Answer = 'accept' | 'upper' | 'refuse' | 'late';

export interface MountedField {
  host: HTMLElement;
  /** The value the app holds. */
  model: () => string;
  /** The app sets a value of its own. */
  set: (value: string) => void;
  /** The app renders again for something else, holding the same value. */
  tick: () => void;
}

type Mount = (field: TypedField, answer: Answer) => Promise<MountedField>;
type Box = HTMLInputElement | HTMLTextAreaElement;

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
/** Longer than the wait the wrappers ask for, plus a late echo. */
const settle = () => pause(250);

/** Puts `text` where the caret is, as one input event. */
function insert(box: Box, text: string, inputType = 'insertText'): void {
  const start = box.selectionStart ?? 0;
  box.setRangeText(text, start, box.selectionEnd ?? 0);
  // Set by hand: the test DOM does not move the caret as browsers do.
  box.setSelectionRange(start + text.length, start + text.length);
  box.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType, data: text }));
}

/** Waits for the app's answer, leaving the field first when it only reports then. */
async function settleWith(field: TypedField, box: Box): Promise<void> {
  await settle();
  if (!ON_COMMIT.has(field.name)) return;
  // What a browser does for a user who tabs away.
  box.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  box.blur();
  await settle();
}

/** Mounts a field holding "ab" and returns its native control with the caret at `caret`. */
async function open(mount: Mount, field: TypedField, answer: Answer, caret = 2) {
  const mounted = await mount(field, answer);
  await pause(40);
  const box = mounted.host.shadowRoot!.querySelector<Box>('textarea, input:not([type=hidden])')!;
  box.focus();
  box.setSelectionRange(caret, caret);
  return { ...mounted, box };
}

/** The cases where the app accepts what is typed. */
function runTypingCases(mount: Mount): void {
  test.each(TYPED_FIELDS)('$name: typing with a pause and without one keeps every character', async (field) => {
    const { box, model } = await open(mount, field, 'accept');
    insert(box, 'c');
    await pause(20);
    for (const char of 'def') insert(box, char);
    await settleWith(field, box);
    expect(box.value).toBe('abcdef');
    expect(model()).toBe('abcdef');
  });

  test.each(TYPED_FIELDS)('$name: typing in the middle leaves the caret there', async (field) => {
    const { box, model } = await open(mount, field, 'accept', 1);
    insert(box, 'x');
    await pause(20);
    insert(box, 'y');
    await settle();
    expect(box.value).toBe('axyb');
    expect(box.selectionStart).toBe(3);
    await settleWith(field, box);
    expect(model()).toBe('axyb');
  });

  test.each(TYPED_FIELDS)('$name: a late echo does not take characters away', async (field) => {
    const { box } = await open(mount, field, 'late');
    for (const char of 'cde') {
      insert(box, char);
      await pause(10);
    }
    await settleWith(field, box);
    expect(box.value).toBe('abcde');
  });

}

/** The cases where the app answers with something else, or not at all. */
function runAnswerCases(mount: Mount, keepsRefused: ReadonlySet<string>): void {
  test.each(TYPED_FIELDS)('$name: an app that changes the text wins', async (field) => {
    const { box, model } = await open(mount, field, 'upper');
    insert(box, 'c');
    await settleWith(field, box);
    expect(model()).toBe('ABC');
    expect(box.value).toBe('ABC');
  });

  test.each(TYPED_FIELDS)('$name: an app that refuses gets its value back', async (field) => {
    const { box, model } = await open(mount, field, 'refuse');
    insert(box, 'c');
    await settleWith(field, box);
    expect(model()).toBe('ab');
    expect(box.value).toBe(keepsRefused.has(field.name) ? 'abc' : 'ab');
  });

  test.each(TYPED_FIELDS)('$name: paste and composed text arrive whole', async (field) => {
    const { box, model } = await open(mount, field, 'accept');
    insert(box, 'cd', 'insertFromPaste');
    await settle();
    box.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, composed: true }));
    insert(box, 'é', 'insertCompositionText');
    await settle();
    expect(box.value).toBe('abcdé');
    box.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, composed: true, data: 'é' }));
    // Browsers send one more input event once the composition ends.
    box.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText' }));
    await settleWith(field, box);
    expect(model()).toBe('abcdé');
    expect(box.value).toBe('abcdé');
  });

  test.each(TYPED_FIELDS)('$name: removing the field while it waits does nothing', async (field) => {
    const { host, box, model } = await open(mount, field, 'refuse');
    insert(box, 'c');
    host.remove();
    await settle();
    expect(model()).toBe('ab');
    // What was never accepted must not come back when the field is moved in the page.
    if (!ON_COMMIT.has(field.name)) expect(box.value).toBe('ab');
  });
}

/** The cases where the app renders or writes on its own. */
function runRenderCases(mount: Mount, losesOnRender: ReadonlySet<string>): void {
  test.each(TYPED_FIELDS)('$name: a render with the old value does not take the typed text', async (field) => {
    const { box, tick } = await open(mount, field, 'late');
    insert(box, 'c');
    for (let turn = 0; turn < 5; turn += 1) {
      tick();
      await pause(10);
      expect(box.value).toBe(losesOnRender.has(field.name) ? 'ab' : 'abc');
    }
    await settleWith(field, box);
    expect(box.value).toBe(losesOnRender.has(field.name) ? 'ab' : 'abc');
  });

  test.each(TYPED_FIELDS)('$name: the app clears and refills the field at once', async (field) => {
    const { box, set } = await open(mount, field, 'accept');
    insert(box, 'c');
    await settleWith(field, box);
    for (const next of ['', 'ab']) {
      set(next);
      // Less than the wait: the app's own value never waits.
      await pause(30);
      expect(box.value).toBe(next);
    }
  });
}

/** Types one character into the cell that has the focus, as a keyboard does. */
function typeInCell(host: HTMLElement, character: string): void {
  const cell = host.shadowRoot!.activeElement as HTMLInputElement;
  cell.value = character;
  cell.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: character }));
}

/** The case of the field with one cell per character. */
function runCellCases(mount: Mount): void {
  test(`${CELL_FIELD.name}: typing cell by cell keeps every character`, async () => {
    const { host, model, set } = await mount(CELL_FIELD, 'accept');
    await pause(40);
    // The field is numeric: the app replaces the letters every field starts with.
    set('12');
    await pause(40);
    host.shadowRoot!.querySelectorAll<HTMLInputElement>('input')[2]!.focus();
    for (const character of '34') {
      typeInCell(host, character);
      await pause(40);
    }
    await settle();
    expect(model()).toBe('1234');
    expect((host as HTMLElement & { value: string }).value).toBe('1234');
  });
}

/** What a binding is known not to do, by field. */
export interface KnownLimits {
  /** Left showing a refused text: no controlled mode, and the old value is not written back. */
  keepsRefused?: ReadonlySet<string>;
  /** Losing the typed text to a render that holds the old value: no wait for the app. */
  losesOnRender?: ReadonlySet<string>;
}

/** Registers the shared cases for one framework. */
export function runTypedCases(mount: Mount, limits: KnownLimits = {}): void {
  runTypingCases(mount);
  runAnswerCases(mount, limits.keepsRefused ?? new Set());
  runRenderCases(mount, limits.losesOnRender ?? new Set());
  runCellCases(mount);
}
