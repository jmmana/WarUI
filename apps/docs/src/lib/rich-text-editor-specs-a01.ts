import type { RichTextSpec } from './rich-text-editor-specs.js';

export const richTextSpecsA01: Record<string, RichTextSpec> = {
  'RICH-A01-F01': [
    'Basic Editor Mount (Uncontrolled Mode)',
    "Typing updates the editor immediately without any host re-render. Clicking 'Read value' shows the current document. Changing defaultValue after mount has no effect until the editor is remounted.",
  ],
  'RICH-A01-F02': [
    'Controlled Mode with value and onChange',
    "Typing emits onChange and the panel updates. With 'Freeze updates' on, the editor reverts to the host value on each keystroke. Loading a template replaces the content, and the caret is clamped to a valid position.",
  ],
  'RICH-A01-F03': [
    'Schema Definition: Nodes and Marks',
    'Switching to a narrower schema rebuilds the editor. Disallowed formatting commands become disabled, and the current content is normalized to fit the schema.',
  ],
  'RICH-A01-F04': [
    'Content Normalization on Load',
    'Loading invalid samples produces a valid document plus a report entry per repair. With strictMode on, loading fails with a descriptive error and the previous document stays intact.',
  ],
  'RICH-A01-F05': [
    'Deterministic Transactions',
    'After recording edits, replaying them on the initial document produces an identical document hash. The slider scrubs through intermediate states.',
  ],
  'RICH-A01-F06': [
    'Selection Model Inspector',
    'Clicking text shows a collapsed TextSelection. Dragging backwards shows head < anchor. Clicking the image shows a NodeSelection, and pressing Ctrl/Cmd+A shows AllSelection.',
  ],
  'RICH-A01-F07': [
    'Programmatic Cursor and Selection Control',
    'Buttons move the caret or selection precisely and scroll it into view when enabled. A bookmark survives intervening edits and restores to the mapped position.',
  ],
  'RICH-A01-F08': [
    'Marks and Stored Marks at Collapsed Cursor',
    'With the caret collapsed, toggling bold shows it as stored. Typing applies it, while moving the caret clears the stored marks. Typing at the end of a bold run continues bold only if the mark is inclusive.',
  ],
  'RICH-A01-F09': [
    'Block Structure Commands',
    'Commands that would violate the schema are disabled. Executing a command updates the structure, and the selection stays on the same text.',
  ],
  'RICH-A01-F10': [
    'Undo/Redo History with Grouping',
    'Rapid typing groups into one entry. Pausing past groupDelay starts a new entry. API inserts flagged as excluded do not appear in the stack but are preserved when undoing around them.',
  ],
  'RICH-A01-F11': [
    'Editable, Read-Only and Disabled States',
    'Read-only mode allows selection and copy but blocks typing, paste and drop. Disabled mode blocks focus and appears dimmed. API inserts succeed in read-only mode only when allowed.',
  ],
  'RICH-A01-F12': [
    'Paste and Drop Normalization',
    'Inserted content conforms to the schema. Scripts, event handlers and disallowed elements are removed, and plain-text newlines become paragraphs or hard breaks per the configuration.',
  ],
  'RICH-A01-F13': [
    'Lossless JSON Serialization Round-Trip',
    "Round-tripping any number of times reports 'identical'. Editing the JSON and loading it updates the editor, with invalid parts normalized and reported.",
  ],
  'RICH-A01-F14': [
    'HTML Serialization Round-Trip',
    'toHTML produces semantic tags, and round-tripping reports identical documents. Arbitrary custom HTML loads with normalization.',
  ],
  'RICH-A01-F15': [
    'Markdown Serialization Round-Trip',
    'Edits sync both ways. Supported content round-trips identically, while unsupported constructs trigger onLossyConversion with paths and fallbacks.',
  ],
  'RICH-A01-F16': [
    'Position Mapping Through Transactions',
    "Anchors move with their text. An insertion exactly at an anchor respects the bias, and deleting an anchor's range flags it as deleted.",
  ],
  'RICH-A01-F17': [
    'Transaction Filters and Appended Transactions',
    'Input past maxLength is rejected and onTransactionRejected fires. Edits inside the locked paragraph are blocked, and new headings receive IDs immediately.',
  ],
  'RICH-A01-F18': [
    'Custom Normalization Rules',
    'Deleting the title restores an empty H1 at the top. Creating two adjacent lists merges them, and the log shows which rule acted.',
  ],
  'RICH-A01-F19': [
    'Typed Node Attributes with Validation',
    'Valid edits apply. Invalid values are coerced (heading level 7 becomes 3) or rejected with an error, depending on the policy, and javascript: links are never accepted.',
  ],
  'RICH-A01-F20': [
    'Atom and Inline Void Node Cursor Behaviour',
    "The arrow keys pass over each atom in one step. Backspace either selects the atom first or deletes it, depending on the setting, and the atom's internal text is never editable.",
  ],
  'RICH-A01-F21': [
    'Gap Cursor Between Non-Text Blocks',
    'Arrow keys stop at gaps between blocks and show a visible gap cursor. Typing inserts a new paragraph at the gap, and with the feature disabled the gaps are skipped.',
  ],
  'RICH-A01-F22': [
    'IME and Composition-Safe Input',
    "During composition the indicator shows 'composing'. External updates are deferred, and on commit the final text is inserted once with correct marks.",
  ],
  'RICH-A01-F23': [
    'Change Events with Changed Ranges',
    'Each edit flashes its affected range. The outline updates only the changed headings, and debounce coalesces multiple transactions into one event with merged ranges.',
  ],
  'RICH-A01-F24': [
    'Serializable Steps and Deterministic Rebase',
    "While offline, the editors diverge. On sync, both converge to an identical document with an equal hash, and each user's caret remains at the mapped position.",
  ],
  'RICH-A01-F25': [
    'Versioned Schema Migration',
    'Loading v1 runs the v1 to v2 and v2 to v3 migrations in order and displays the report, while v3 loads untouched. A missing migration path either falls back to normalization or throws, depending on the toggle.',
  ],
};
