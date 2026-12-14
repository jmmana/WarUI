import {
  markdownSample,
  type MarkdownEditorElement,
} from './markdown-editor-kit.js';
import type { MarkdownSpec } from './markdown-editor-specs.js';

void markdownSample;
export type { MarkdownEditorElement };

export const markdownSpecsA02: Record<string, MarkdownSpec> = {
  'MARK-A02-F01': [
    'CommonMark Core Rendering',
    'The preview updates as the user types. Constructs that CommonMark does not define, such as tables, stay as literal paragraph text. The raw HTML view shows clean output with no wrapper markup.',
    {
      props: { dialect: 'commonmark', mode: 'split' },
      value:
        '# Heading\n\nSetext\n===\n\n- a\n  - b\n\n> quote\nlazy\n\n| a | b |\n| - | - |\n',
      actions: {
        'Show HTML': (e) => {
          e.dataset['html'] = String(e.getHtml());
        },
      },
      events: ['war-parse'],
    },
  ],
  'MARK-A02-F02': [
    'Dialect Presets',
    'Switching the preset re-renders the preview immediately. Syntax supported by the selected preset becomes formatted, and unsupported syntax falls back to literal text. The extensions list updates to show exactly what the preset enables.',
    {
      value:
        '~~struck~~ and https://example.com\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n[^1]: note\n\n::: note\nhello\n:::\n',
      props: { dialect: 'commonmark', mode: 'split' },
      actions: {
        commonmark: (e) => {
          e.dialect = 'commonmark';
        },
        gfm: (e) => {
          e.dialect = 'gfm';
        },
        extended: (e) => {
          e.dialect = 'extended';
        },
        'Show extensions': (e) => {
          e.dataset['ext'] = (
            e.getDialect() as { enabled: string[] }
          ).enabled.join(', ');
        },
      },
      events: ['war-dialectchange'],
    },
  ],
  'MARK-A02-F03': [
    'GFM Strikethrough',
    'Double-tilde spans render as <del>. Single-tilde spans render as <del> only when the single-tilde option is on. Escaped tildes always stay literal.',
    {
      value: '~~double~~, ~single~ and \\~~escaped\\~~ tildes.\n',
      props: { mode: 'split' },
      actions: {
        'Single tilde on': (e) => {
          e.extensions = { strikethrough: { singleTilde: true } };
        },
        'Single tilde off': (e) => {
          e.extensions = undefined;
        },
        'Strikethrough off': (e) => {
          e.extensions = { strikethrough: false };
        },
      },
    },
  ],
  'MARK-A02-F04': [
    'GFM Tables',
    'The table renders with <thead> and <tbody>. The alignment output follows the selected mode. Short rows are padded with empty cells and extra cells are dropped. When the extension is off, the source shows as a paragraph.',
    {
      value:
        '| Name | Default | Note |\n| :--- | ---: | :---: |\n| `a` | 1 \\| 2 |\n| b | 3 | x | dropped |\n',
      props: { mode: 'split' },
      actions: {
        'Tables off': (e) => {
          e.extensions = { tables: false };
        },
        'Class alignment': (e) => {
          e.extensions = { tables: { alignmentMode: 'class' } };
        },
        'Attribute alignment': (e) => {
          e.extensions = { tables: { alignmentMode: 'attribute' } };
        },
        'Style alignment': (e) => {
          e.extensions = { tables: { alignmentMode: 'style' } };
        },
        'Add a row': (e) => {
          e.setValue(`${e.getValue()}| new | 0 | y |\n`);
        },
      },
      events: ['war-parse'],
    },
  ],
  'MARK-A02-F05': [
    'GFM Task Lists',
    'Clicking a checkbox flips [ ] and [x] in the source at the exact line. onTaskToggle logs the line number, the new state and the item text. In non-interactive mode, the checkboxes are disabled.',
    {
      value:
        '- [x] Write spec\n- [ ] Review\n  - [ ] Nested item\n- [ ] Ship\n\n> - [ ] Quoted task\n',
      props: {
        mode: 'split',
        extensions: { taskLists: { interactive: true } },
      },
      actions: {
        'Interactive off': (e) => {
          e.extensions = { taskLists: { interactive: false } };
        },
        'Interactive on': (e) => {
          e.extensions = { taskLists: { interactive: true } };
        },
        'Toggle line 2': (e) => {
          e.toggleTask(2);
        },
        'Task lists off': (e) => {
          e.extensions = { taskLists: false };
        },
      },
      events: ['war-tasktoggle'],
    },
  ],
  'MARK-A02-F06': [
    'Autolinks and Literal URL Detection',
    'Bare URLs become links only when the extension is on. Trailing punctuation is excluded from the link. Protocols that are not in the allowlist stay as plain text. The target and rel attributes are applied consistently.',
    {
      value:
        '<https://angle.example/path>\n\nBare https://example.com/docs. And www.example.org, mail me+tag@example.com.\n\n(https://example.com/a_(b)) javascript:alert(1)\n',
      props: { mode: 'split', linkTarget: '_blank' },
      actions: {
        'Autolinks off': (e) => {
          e.extensions = { autolinks: false };
        },
        'Autolinks on': (e) => {
          e.extensions = { autolinks: true };
        },
        'Allow ftp': (e) => {
          e.extensions = { autolinks: { protocols: ['http', 'https', 'ftp'] } };
        },
        'rel=nofollow': (e) => {
          e.linkRel = 'nofollow';
        },
      },
      events: ['war-linkcreate'],
    },
  ],
  'MARK-A02-F07': [
    'Footnotes',
    'References render as superscript links numbered by first use. The footnote section lists the definitions with back-links. A reference used twice gets two back-links. A reference with no definition stays literal text.',
    {
      value:
        'Second[^b] was defined first, first[^a] was referenced first.\n\n[^b]: Defined first, numbered second... no, numbered by reference.\n[^a]: A note\n\n    with two paragraphs.\n[^unused]: Omitted from the section.\n',
      props: { mode: 'split' },
      actions: {
        'Prefix p1-': (e) => {
          e.extensions = {
            footnotes: { idPrefix: 'p1-', sectionLabel: 'Notes' },
          };
        },
        'Default ids': (e) => {
          e.extensions = undefined;
        },
        'Show getFootnotes()': (e) => {
          e.dataset['notes'] = JSON.stringify(
            (
              e.getFootnotes() as {
                label: string;
                number: number;
                refCount: number;
              }[]
            ).map((n) => [n.label, n.number, n.refCount]),
          );
        },
        'Footnotes off': (e) => {
          e.extensions = { footnotes: false };
        },
      },
    },
  ],
  'MARK-A02-F08': [
    'Granular Extension Toggles',
    'Toggling an extension marks it as an override and re-parses the content. Changing the preset keeps the explicit overrides. Reset returns the configuration to the pure preset.',
    {
      value:
        '~~strike~~ ~one~\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n- [x] task\n\nhttps://example.com\n',
      props: { mode: 'split' },
      actions: {
        'tables off': (e) => {
          e.setExtension('tables', false);
        },
        'tables on': (e) => {
          e.setExtension('tables', true);
        },
        singleTilde: (e) => {
          e.setExtension('strikethrough', { singleTilde: true });
        },
        'taskLists off': (e) => {
          e.setExtension('taskLists', false);
        },
        'autolinks off': (e) => {
          e.setExtension('autolinks', false);
        },
        'Show resolved config': (e) => {
          e.dataset['config'] = JSON.stringify(
            (e.getDialect() as { enabled: string[] }).enabled,
          );
        },
      },
      events: ['war-dialectchange'],
    },
  ],
  'MARK-A02-F09': [
    'Raw HTML Policy',
    "'escape' shows the tags as text, and 'strip' removes them. 'sanitize' keeps the allowlisted tags and drops dangerous ones, logging each removal. 'allow' shows a prominent warning banner in the demo.",
    {
      value:
        'Inline <b onclick="alert(1)">bold</b> and <script>bad()</script>.\n\n<div class="box" onmouseover="x()">\n<a href="javascript:alert(1)">link</a>\n</div>\n',
      props: { mode: 'split' },
      actions: {
        escape: (e) => {
          e.htmlPolicy = 'escape';
        },
        strip: (e) => {
          e.htmlPolicy = 'strip';
        },
        sanitize: (e) => {
          e.htmlPolicy = 'sanitize';
        },
        'sanitize + mark': (e) => {
          e.htmlPolicy = 'sanitize';
          e.htmlAllowlist = { tags: ['mark'] };
        },
        'allow (unsafe)': (e) => {
          e.sanitize = false;
          e.htmlPolicy = 'allow';
        },
      },
      events: ['war-htmlsanitized'],
    },
  ],
  'MARK-A02-F10': [
    'Heading IDs and Slug Generation',
    'Each heading gets a unique id, with numeric suffixes added for duplicates. The outline panel updates as the user types, and clicking an outline entry scrolls the preview to that heading.',
    {
      value:
        '# Guide\n\n## Setup\n\n## Usage\n\n### Usage\n\nSetext heading\n---\n\n## Usage\n',
      props: { mode: 'split' },
      actions: {
        'Prefix doc-': (e) => {
          e.headingIdPrefix = 'doc-';
        },
        'Uppercase slugify': (e) => {
          e.slugify = (text: string) => text.toUpperCase();
        },
        'Default slugify': (e) => {
          e.slugify = undefined;
          e.headingIdPrefix = '';
        },
        'Ids off': (e) => {
          e.headingIds = false;
        },
        'Show outline': (e) => {
          e.dataset['outline'] = JSON.stringify(
            (e.getOutline() as { id: string }[]).map((o) => o.id),
          );
        },
      },
      events: ['war-outlinechange'],
    },
  ],
  'MARK-A02-F11': [
    'Definition Lists',
    'Terms and definitions render semantically. When the extension is disabled, colon lines appear as ordinary paragraphs. Tight mode removes the <p> wrapper from definitions.',
    {
      value:
        'Markdown\n: A lightweight markup language.\n: Created in 2004.\n\nAPI\n: First paragraph of the definition.\n\n    A second paragraph and a list:\n\n    - one\n    - two\n',
      props: { mode: 'split', dialect: 'extended' },
      actions: {
        'Loose definitions': (e) => {
          e.extensions = { definitionLists: { tight: false } };
        },
        'Tight definitions': (e) => {
          e.extensions = { definitionLists: { tight: true } };
        },
        'Definition lists off': (e) => {
          e.extensions = { definitionLists: false };
        },
      },
    },
  ],
  'MARK-A02-F12': [
    'Abbreviations',
    'Matching words gain <abbr title> wrappers. Definitions written in the document override global entries. Words that only contain an abbreviation as part of a longer word, such as HTMLElement, are not wrapped.',
    {
      value:
        'The HTML spec, the W3C and W3 groups, e.g. this one. `HTML` stays code.\n\n*[HTML]: HyperText Markup Language\n*[W3C]: World Wide Web Consortium\n*[W3]: Web working groups\n*[e.g.]: for example\n',
      props: { mode: 'split', dialect: 'extended' },
      actions: {
        'Add global API': (e) => {
          e.extensions = {
            abbreviations: {
              globals: { API: 'Application Programming Interface' },
            },
          };
          e.setValue(`${e.getValue()}\nThe API too.\n`);
        },
        'Show abbreviations': (e) => {
          e.dataset['abbr'] = JSON.stringify(e.getAbbreviations());
        },
        'Abbreviations off': (e) => {
          e.extensions = { abbreviations: false };
        },
      },
    },
  ],
  'MARK-A02-F13': [
    'Custom Containers',
    'Registered containers use their renderer and receive the name, the args and the child AST. Unknown containers follow the selected handling. Nesting resolves by fence length.',
    {
      value:
        ':::: outer\n::: inner Args here\nNested content\n:::\nMore outer content\n::::\n\n::: card big\nRendered by a registered container.\n:::\n\n::: never-closed\nRuns to the end.\n',
      props: { mode: 'split', dialect: 'extended' },
      actions: {
        'Register card': (e) => {
          (e as unknown as { __off?: () => void }).__off = e.registerContainer(
            'card',
            (c: { children: string; args: string }) =>
              `<section class="card" data-args="${c.args}">${c.children}</section>`,
          );
        },
        'Unregister card': (e) => {
          (e as unknown as { __off?: () => void }).__off?.();
        },
        'Unknown: strip': (e) => {
          e.extensions = { containers: { unknown: 'strip' } };
        },
        'Unknown: div': (e) => {
          e.extensions = { containers: { unknown: 'div' } };
        },
      },
    },
  ],
  'MARK-A02-F14': [
    'Admonitions and Callouts',
    "Both syntaxes produce the same AST node type (admonition). Unknown types fall back to 'note', with a diagnostic. Collapsible callouts render as disclosure widgets.",
    {
      value:
        '::: warning Check this\nContainer syntax.\n:::\n\n> [!TIP]\n> Block-quote alert syntax with a default title.\n\n> [!DANGER]- Collapsed by default\n> Hidden body.\n\n> [!NOTE]+ Open and collapsible\n> Visible body.\n',
      props: { mode: 'split', dialect: 'extended' },
      actions: {
        'Register idea type': (e) => {
          e.registerAdmonitionType('idea', { label: 'Idea', icon: 'bulb' });
          e.setValue(`${e.getValue()}\n::: idea\nA custom type.\n:::\n`);
        },
        'Quote syntax only': (e) => {
          e.extensions = { admonitions: { syntax: 'quote' } };
        },
        'Both syntaxes': (e) => {
          e.extensions = { admonitions: { syntax: 'both' } };
        },
        'Admonitions off': (e) => {
          e.extensions = { admonitions: false };
        },
      },
    },
  ],
  'MARK-A02-F15': [
    'Front Matter',
    'The front matter block does not appear in the preview, and the JSON viewer shows the parsed data. A syntax error keeps the raw text available and emits a diagnostic, and the body still renders.',
    {
      value:
        '---\ntitle: Release notes\ntags: [news, v2]\nauthor:\n  name: Ana\n---\n# Heading\n\nBody text.\n',
      props: { mode: 'split', dialect: 'extended' },
      actions: {
        'Show front matter': (e) => {
          e.dataset['fm'] = JSON.stringify(e.getFrontMatter());
        },
        'TOML sample': (e) => {
          e.setValue('+++\ntitle = "Hello"\ndraft = true\n+++\nBody\n');
        },
        'Broken YAML': (e) => {
          e.setValue('---\nkey: [oops\n---\nBody\n');
        },
        'Front matter off': (e) => {
          e.extensions = { frontMatter: false };
        },
      },
      events: ['war-frontmatterchange'],
    },
  ],
  'MARK-A02-F16': [
    'AST Access and Inspector',
    'The tree updates on every parse. Selecting a node highlights the matching source range and the matching rendered element.',
    {
      value:
        '# Title *em*\n\nA paragraph with `code` and a [link](https://example.com).\n\n- [x] done\n- open\n',
      props: { mode: 'split' },
      actions: {
        'Show AST': (e) => {
          e.dataset['ast'] = JSON.stringify(e.getAst(), null, 1).slice(0, 600);
        },
        'List node types': (e) => {
          const types: string[] = [];
          e.walk(e.getAst(), (n: { type: string }) => {
            types.push(n.type);
          });
          e.dataset['types'] = types.join(' ');
        },
        'Skip lists': (e) => {
          const types: string[] = [];
          e.walk(e.getAst(), (n: { type: string }) => {
            types.push(n.type);
            if (n.type === 'list') return 'skip';
          });
          e.dataset['types'] = types.join(' ');
        },
      },
      events: ['war-parse'],
    },
  ],
  'MARK-A02-F17': [
    'Source Position Mapping',
    "Scrolling one pane aligns the other pane at block granularity. Double-clicking a preview block places the cursor at that block's source start. The data attributes are present only when the option is on.",
    {
      value:
        '---\ntitle: x\n---\n# Head\n\n> quoted *text*\n\nLast paragraph\n',
      props: {
        mode: 'split',
        dialect: 'extended',
        sourcePositions: true,
        jumpToSource: true,
      },
      actions: {
        'Positions off': (e) => {
          e.sourcePositions = false;
        },
        'Positions on': (e) => {
          e.sourcePositions = true;
        },
        'Jump on': (e) => {
          e.jumpToSource = true;
        },
        'Jump off': (e) => {
          e.jumpToSource = false;
        },
      },
      events: ['war-previewactivate'],
    },
  ],
};
