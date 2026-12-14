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
  'RICH-A02-F05': [
    'Inline Code Mark',
    'With exclusion on, applying code strips bold and italic from the range, and the formatting buttons are disabled while the caret is inside code. With exclusion off, the marks coexist.',
  ],
  'RICH-A02-F06': [
    'Subscript and Superscript',
    'Applying superscript to a subscripted character converts it to superscript. Only one of the two buttons can be pressed at a time.',
  ],
  'RICH-A02-F07': [
    'Highlight Mark with Palette',
    'The main button applies the last-used color. The dropdown offers the palette. Applying a different color to highlighted text replaces the color rather than nesting a second highlight.',
  ],
  'RICH-A02-F08': [
    'Text Color',
    'The chosen color applies to the selection, and the picker indicator shows the current color. Custom input accepts valid CSS colors and rejects invalid ones with an inline message.',
  ],
  'RICH-A02-F09': [
    'Background (Text Shading) Color',
    'Background color produces a styled span and highlight produces a mark element. Both can be applied to the same text, and the highlight paints above the background color.',
  ],
  'RICH-A02-F10': [
    'Font Family',
    "The selected text takes the chosen family. The dropdown label shows the current family, or 'Mixed' for a mixed selection.",
  ],
  'RICH-A02-F11': [
    'Font Size',
    'Presets apply exactly. Custom values are clamped to min/max. The +/- buttons move to the next preset and step each part of a mixed selection relative to its own size.',
  ],
  'RICH-A02-F12': [
    'Clear Formatting',
    'Clicking Clear formatting strips all marks except the preserved ones. With a collapsed caret, it clears the stored marks for the next typed text.',
  ],
  'RICH-A02-F13': [
    'Stored Marks at Collapsed Caret',
    'Toggling bold and italic lights up both buttons. Typed text carries both marks. Moving the caret clears the pending marks when the reset option is on.',
  ],
  'RICH-A02-F14': [
    'Active-State Reporting API',
    'Moving the caret or selection updates the inspector. The event fires only when the state actually changes.',
  ],
};
