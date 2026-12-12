import type { WarInPlaceEditor } from '@warlockcode/warui';
import { defineKitExample } from './kit-example.js';

export {
  Editor,
  display,
  field,
  leave,
  peer,
  press,
  settle,
  shadowText,
  typeInto,
  inPlaceEditorInteract,
  inPlaceEditorSetData,
} from './in-place-editor-helpers.js';

export const warInPlaceEditorExample = defineKitExample<WarInPlaceEditor>({
  tag: 'war-in-place-editor',
  react: 'WarInPlaceEditor',
  events: [
    'war-editstart',
    'war-editend',
    'war-change',
    'war-save',
    'war-saveerror',
    'war-validate',
    'war-undo',
    'war-conflict',
    'war-error',
  ],
  prepare(editor) {
    editor.label = 'Name';
    editor.value = 'Ada Lovelace';
  },
  show: (editor) => editor.focus(),
  showLabel: 'Focus',
});
