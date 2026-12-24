import type {
  RichTextElement,
  RichTextScenario,
} from './rich-text-editor-kit.js';

const paragraphs = (...texts: string[]) => ({
  type: 'doc',
  content: texts.map((text) => ({
    type: 'paragraph',
    content: [{ type: 'text', text }],
  })),
});
const html = (el: RichTextElement): string => el.toHTML();
const options =
  (mark: string, patch: Record<string, unknown>) => (el: RichTextElement) => {
    el.markOptions = {
      ...(el.markOptions as Record<string, object> | undefined),
      [mark]: {
        ...((el.markOptions as Record<string, object> | undefined)?.[mark] ??
          {}),
        ...patch,
      },
    };
  };

/** Controls and live panels of the A02 inline formatting examples. */
export const richTextScenariosA02: Record<string, RichTextScenario> = {
  'RICH-A02-F01': {
    bare: true,
    props: {
      toolbar: ['bold'],
      defaultValue: paragraphs(
        'Select a product name and press Ctrl/Cmd+B.',
        'A second paragraph of plain text.',
      ),
    },
    actions: {
      'Output tag: strong': options('bold', { outputTag: 'strong' }),
      'Output tag: b': options('bold', { outputTag: 'b' }),
      'Shortcut off': options('bold', { shortcut: false }),
      'Shortcut on': options('bold', { shortcut: true }),
    },
    state: html,
  },
  'RICH-A02-F02': {
    bare: true,
    props: {
      toolbar: ['bold', 'italic', 'heading2', 'heading3'],
      defaultValue: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'Read ' },
              { type: 'text', text: 'the book', marks: [{ type: 'bold' }] },
              { type: 'text', text: ' now' },
            ],
          },
        ],
      },
    },
    actions: {
      'Output tag: em': options('italic', { outputTag: 'em' }),
      'Output tag: i': options('italic', { outputTag: 'i' }),
      'Shortcut off': options('italic', { shortcut: false }),
      'Shortcut on': options('italic', { shortcut: true }),
      'Read only': (el) => {
        el.readOnly = !el.readOnly;
      },
    },
    state: html,
  },
  'RICH-A02-F03': {
    bare: true,
    props: {
      toolbar: ['underline'],
      defaultValue: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'See ' },
              {
                type: 'text',
                text: 'the clause',
                marks: [
                  { type: 'link', attrs: { href: 'https://example.com' } },
                ],
              },
              { type: 'text', text: ' today' },
            ],
          },
        ],
      },
    },
    actions: {
      'Output: u tag': options('underline', { outputTag: 'u' }),
      'Output: styled span': options('underline', { outputTag: 'span' }),
      'Shortcut off': options('underline', { shortcut: false }),
      'Shortcut on': options('underline', { shortcut: true }),
    },
    state: html,
  },
  'RICH-A02-F04': {
    bare: true,
    props: {
      toolbar: ['strike', 'underline'],
      defaultValue: paragraphs(
        'Write the report',
        'Send the invoice',
        'Book the venue',
      ),
    },
    actions: {
      'Output: s': options('strike', { outputTag: 's' }),
      'Output: del': options('strike', { outputTag: 'del' }),
      'Rebind to Mod-Shift-S': (el) => {
        el.keymap = { strike: 'Mod-Shift-s' };
      },
      'Default shortcut': (el) => {
        el.keymap = undefined;
      },
    },
    state: html,
  },
  'RICH-A02-F05': {
    bare: true,
    props: {
      toolbar: ['bold', 'italic', 'code'],
      defaultValue: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'Call ' },
              { type: 'text', text: 'run', marks: [{ type: 'bold' }] },
              { type: 'text', text: ' or use ' },
              { type: 'text', text: 'warui', marks: [{ type: 'code' }] },
              { type: 'text', text: ' now' },
            ],
          },
        ],
      },
    },
    actions: {
      'Excludes on': options('code', { excludes: true }),
      'Excludes off': options('code', { excludes: false }),
      'Shortcut off': options('code', { shortcut: false }),
    },
    state: html,
  },
  'RICH-A02-F06': {
    bare: true,
    props: {
      toolbar: ['subscript', 'superscript'],
      defaultValue: paragraphs('H2O and x2 + y2'),
    },
    state: html,
  },
  'RICH-A02-F07': {
    bare: true,
    props: {
      toolbar: ['highlight'],
      markOptions: {
        highlight: {
          palette: [
            { name: 'Lemon', color: '#fff3a3' },
            { name: 'Mint', color: '#b9f6ca' },
            { name: 'Sky', color: '#b3e5fc' },
            { name: 'Rose', color: '#f8bbd0' },
          ],
        },
      },
      defaultValue: paragraphs(
        'The release notes explain every change made during the quarter.',
      ),
    },
    actions: {
      'Multicolor on': options('highlight', { multicolor: true }),
      'Multicolor off': options('highlight', { multicolor: false }),
    },
    state: html,
  },
  'RICH-A02-F08': {
    bare: true,
    props: {
      toolbar: ['textColor'],
      markOptions: { textColor: { allowCustom: true, valueFormat: 'hex' } },
      defaultValue: paragraphs('Alpha Beta Gamma Delta'),
    },
    actions: {
      'Format: hex': options('textColor', { valueFormat: 'hex' }),
      'Format: rgb': options('textColor', { valueFormat: 'rgb' }),
      'Format: css variable': options('textColor', { valueFormat: 'variable' }),
      'Custom input on': options('textColor', { allowCustom: true }),
      'Custom input off': options('textColor', { allowCustom: false }),
    },
    state: html,
  },
  'RICH-A02-F09': {
    bare: true,
    props: {
      toolbar: ['backgroundColor', 'highlight'],
      markOptions: {
        backgroundColor: {
          palette: [
            { name: 'Sand', color: '#f5e6c8' },
            { name: 'Sky', color: '#cfe8ff' },
          ],
        },
        highlight: {
          palette: [
            { name: 'Lemon', color: '#fff3a3' },
            { name: 'Rose', color: '#f8bbd0' },
          ],
        },
      },
      defaultValue: paragraphs('Shade this text, and highlight part of it.'),
    },
    state: html,
  },
  'RICH-A02-F10': {
    bare: true,
    props: {
      toolbar: ['fontFamily'],
      markOptions: {
        fontFamily: {
          options: [
            { label: 'Sans', stack: 'system-ui, sans-serif' },
            { label: 'Serif', stack: 'Georgia, serif' },
            { label: 'Mono', stack: 'ui-monospace, monospace' },
            { label: 'Rounded', stack: 'ui-rounded, system-ui, sans-serif' },
            { label: 'Cursive', stack: 'cursive' },
          ],
        },
      },
      defaultValue: paragraphs('Pick a family for this sentence.'),
    },
    actions: {
      'Paste: strip unknown': (el) => {
        options('fontFamily', { pastePolicy: 'strip' })(el);
        el.paste({
          html: '<p><span style="font-family: Papyrus">Unknown family</span></p>',
        });
      },
      'Paste: map by first family': (el) => {
        options('fontFamily', { pastePolicy: 'map' })(el);
        el.paste({
          html: '<p><span style="font-family: Georgia, fantasy">Mapped family</span></p>',
        });
      },
    },
    state: html,
  },
  'RICH-A02-F11': {
    bare: true,
    props: {
      toolbar: ['fontSize'],
      markOptions: { fontSize: { min: 8, max: 72 } },
      defaultValue: paragraphs(
        'A paragraph at the default size, with +/- buttons and presets.',
      ),
    },
    actions: {
      'Unit: px': options('fontSize', { unit: 'px' }),
      'Unit: pt': options('fontSize', { unit: 'pt' }),
      'Unit: rem': options('fontSize', {
        unit: 'rem',
        presets: [0.75, 1, 1.25, 1.5, 2],
        min: 0.5,
        max: 4,
        baseSize: 1,
      }),
      'Allow custom input': options('fontSize', { allowCustom: true }),
      'Presets only': options('fontSize', { allowCustom: false }),
    },
    state: html,
  },
  'RICH-A02-F12': {
    bare: true,
    props: {
      toolbar: ['bold', 'italic', 'underline', 'code', 'clearFormatting'],
      markOptions: { clearFormatting: { preserve: [] } },
      defaultValue: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'Plain ' },
              {
                type: 'text',
                text: 'loud, linked and underlined',
                marks: [
                  { type: 'bold' },
                  { type: 'italic' },
                  { type: 'underline' },
                  { type: 'link', attrs: { href: 'https://example.com' } },
                ],
              },
              { type: 'text', text: ' tail' },
            ],
          },
        ],
      },
    },
    actions: {
      'Preserve: none': options('clearFormatting', { preserve: [] }),
      'Preserve: link': options('clearFormatting', { preserve: ['link'] }),
      'Preserve: code': options('clearFormatting', { preserve: ['code'] }),
    },
    state: html,
  },
  'RICH-A02-F13': {
    bare: true,
    props: {
      toolbar: ['bold', 'italic'],
      defaultValue: paragraphs(''),
    },
    actions: {
      'Reset on caret move': (el) => {
        el.keepStoredMarks = false;
      },
      'Keep on caret move': (el) => {
        el.keepStoredMarks = true;
      },
    },
    state: (el) =>
      `stored marks: ${JSON.stringify(el.getStoredMarks())}\n${el.toHTML()}`,
  },
  'RICH-A02-F14': {
    bare: true,
    props: {
      toolbar: ['bold', 'italic', 'textColor'],
      markStateAttributes: true,
      defaultValue: paragraphs('A formatted paragraph to inspect.'),
    },
    actions: {
      'Debounce 0 ms': (el) => {
        el.markStateDebounce = 0;
      },
      'Debounce 200 ms': (el) => {
        el.markStateDebounce = 200;
      },
      'Attributes on': (el) => {
        el.markStateAttributes = true;
      },
      'Attributes off': (el) => {
        el.markStateAttributes = false;
      },
    },
    events: ['war-markstatechange'],
    state: (el) => JSON.stringify(el.getMarkState()),
  },
};
