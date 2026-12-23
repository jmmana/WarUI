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

export type TypedField = (typeof TYPED_FIELDS)[number];

/** Wrappers with a value that is not free text typed key by key, and why. */
export const NOT_TYPED: Readonly<Record<string, string>> = {
  WarAnchor: 'navigation', WarAutocomplete: 'commits a suggestion or, on blur, its own rule',
  WarCascadingSelect: 'picks', WarCheckbox: 'toggle', WarChipGroup: 'picks', WarColorPicker: 'picks',
  WarComboBox: 'commits an option or, on blur, its own rule', WarContextMenu: 'picks',
  WarCurrencyInput: 'number, committed on blur', WarDatePicker: 'date, committed on blur',
  WarDateRangePicker: 'dates, committed on blur', WarDateTimePicker: 'date, committed on blur',
  WarDropdown: 'picks', WarDropdownButton: 'picks', WarFileUploader: 'files', WarFixture: 'test element',
  WarGauge: 'number', WarListBox: 'picks', WarMindMap: 'diagram', WarMultiSelect: 'picks',
  WarNumericTextBox: 'number, committed on blur', WarPinInput: 'one character per cell',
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
  model(): string;
}

type Mount = (field: TypedField, answer: Answer) => Promise<MountedField>;
type Box = HTMLInputElement | HTMLTextAreaElement;

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
/** Longer than the wait the wrappers ask for, plus a late echo. */
const settle = () => pause(250);

/** Puts `text` where the caret is, as one input event. */
function insert(box: Box, text: string, inputType = 'insertText'): void {
  box.setRangeText(text, box.selectionStart ?? 0, box.selectionEnd ?? 0, 'end');
  box.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType, data: text }));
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

/** Registers the shared cases for one framework. */
export function runTypedCases(mount: Mount): void {
  test.each(TYPED_FIELDS)('$name: typing with a pause and without one keeps every character', async (field) => {
    const { box, model } = await open(mount, field, 'accept');
    insert(box, 'c');
    await pause(20);
    for (const char of 'def') insert(box, char);
    await settle();
    expect(box.value).toBe('abcdef');
    expect(model()).toBe('abcdef');
  });

  test.each(TYPED_FIELDS)('$name: typing in the middle leaves the caret there', async (field) => {
    const { box, model } = await open(mount, field, 'accept', 1);
    insert(box, 'x');
    await pause(20);
    insert(box, 'y');
    await settle();
    expect(model()).toBe('axyb');
    expect(box.value).toBe('axyb');
    expect(box.selectionStart).toBe(3);
  });

  test.each(TYPED_FIELDS)('$name: a late echo does not take characters away', async (field) => {
    const { box } = await open(mount, field, 'late');
    for (const char of 'cde') {
      insert(box, char);
      await pause(10);
    }
    await settle();
    expect(box.value).toBe('abcde');
  });

  test.each(TYPED_FIELDS)('$name: an app that changes the text wins', async (field) => {
    const { box, model } = await open(mount, field, 'upper');
    insert(box, 'c');
    await settle();
    expect(model()).toBe('ABC');
    expect(box.value).toBe('ABC');
  });

  test.each(TYPED_FIELDS)('$name: an app that refuses gets its value back', async (field) => {
    const { box, model } = await open(mount, field, 'refuse');
    insert(box, 'c');
    await settle();
    expect(model()).toBe('ab');
    expect(box.value).toBe('ab');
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
    await settle();
    expect(model()).toBe('abcdé');
    expect(box.value).toBe('abcdé');
  });

  test.each(TYPED_FIELDS)('$name: removing the field while it waits does nothing', async (field) => {
    const { host, box, model } = await open(mount, field, 'refuse');
    insert(box, 'c');
    host.remove();
    await settle();
    expect(model()).toBe('ab');
  });
}
