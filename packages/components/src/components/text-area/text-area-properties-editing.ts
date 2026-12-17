import { stringListConverter } from './text-area-converters.js';
/** Reactive properties of the text area: locale, history, mentions, snippets, paste and drop. */
export const textAreaEditingProperties = {
  ariaLabel: { type: String, attribute: 'aria-label' },
  ariaLabelledby: { type: String, attribute: 'aria-labelledby' },
  locale: { type: String },
  i18n: { attribute: false },
  historyLimit: { type: Number, attribute: 'history-limit' },
  historyControls: {
    type: Boolean,
    attribute: 'history-controls',
    reflect: true,
  },
  historyProgrammatic: {
    type: String,
    attribute: 'history-programmatic',
    reflect: true,
  },
  triggers: {
    converter: stringListConverter,
  },
  mentions: { attribute: false },
  emojiPicker: { type: Boolean, attribute: 'emoji-picker', reflect: true },
  emojiSkinTone: { type: Number, attribute: 'emoji-skin-tone' },
  snippets: { attribute: false },
  findEnabled: { type: Boolean, attribute: 'find-enabled', reflect: true },
  shortcuts: { type: Boolean, reflect: true },
  continueLists: {
    type: Boolean,
    attribute: 'continue-lists',
    reflect: true,
  },
  tabBehavior: { type: String, attribute: 'tab-behavior', reflect: true },
  spellcheck: {
    converter: {
      fromAttribute(value: string | null): boolean {
        if (value === null) return true;
        return value.toLowerCase() !== 'false';
      },
      toAttribute(value: boolean): string {
        return value ? 'true' : 'false';
      },
    },
  },
  autocorrect: {
    converter: {
      fromAttribute(value: string | null): boolean {
        if (value === null) return true;
        const norm = value.trim().toLowerCase();
        return norm !== 'off' && norm !== 'false';
      },
      toAttribute(value: boolean): string {
        return value ? 'on' : 'off';
      },
    },
  },
  autocapitalize: { type: String, reflect: true },
  autocomplete: { type: String },
  codeMode: { type: Boolean, attribute: 'code-mode', reflect: true },
  pasteRules: { attribute: false },
  dropText: { type: Boolean, attribute: 'drop-text', reflect: true },
  acceptFiles: { type: String, attribute: 'accept-files' },
  maxDropFileSize: { type: Number, attribute: 'max-drop-file-size' },
  typography: { type: Boolean, reflect: true },
  typographyLocale: { type: String, attribute: 'typography-locale' },
  dictation: { type: Boolean, reflect: true },
  readAloud: { type: Boolean, attribute: 'read-aloud', reflect: true },
};
