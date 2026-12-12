import type { RichTextSpec } from './rich-text-editor-specs.js';

export const richTextSpecsA02: Record<string, RichTextSpec> = {
  'RICH-A02-F01': [
    'Bold Toggle',
    'Selecting text and clicking Bold or pressing Ctrl/Cmd+B wraps the selection in the configured tag, and the button shows a pressed state. Repeating the action removes bold. The HTML panel updates live.',
  ],
  'RICH-A02-F02': [
    'Italic Toggle',
    'Italic applies on top of existing bold without removing it. Both buttons show as pressed when the selection is inside text that carries both marks.',
  ],
  'RICH-A02-F03': [
    'Underline Toggle',
    'Underlined text and linked text both show underlines, but each keeps its own mark. Removing the underline does not affect the link.',
  ],
  'RICH-A02-F04': [
    'Strikethrough Toggle',
    'The selected text shows a line-through. The output tag follows the selected option.',
  ],
};
