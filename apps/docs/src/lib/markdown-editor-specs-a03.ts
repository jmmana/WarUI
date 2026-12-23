import type { MarkdownEditorElement } from './markdown-editor-kit.js';
import type { MarkdownSpec } from './markdown-editor-specs.js';

/** The command methods the demos call. */
type Commands = MarkdownEditorElement & {
  execute(id: string, args?: unknown): Promise<{ ok: boolean; reason?: string }>;
  registerCommand(command: object, options?: { override?: boolean }): void;
  unregisterCommand(id: string): void;
  wrapCommand(id: string, wrapper: (context: CommandContext) => unknown): void;
  resetCommand(id: string): void;
  listCommands(): { id: string }[];
  canExecute(id: string): boolean;
};

interface CommandContext {
  insert(text: string): void;
  callOriginal(): unknown;
}

const commands = (element: MarkdownEditorElement): Commands =>
  element as Commands;

/** Selects the first word, so a formatting command has something to work on. */
const selectWord = (element: MarkdownEditorElement): void =>
  element.setSelection(0, 5);

const stamp = {
  id: 'acme.timestamp',
  label: 'Timestamp',
  run: (context: CommandContext) => context.insert('2026-01-01'),
};

const EVENTS = ['war-aftercommand', 'war-commanderror'];

export const markdownSpecsA03: Record<string, MarkdownSpec> = {
  'MARK-A03-F01': [
    'Default Toolbar',
    'Set `toolbar` to get the eleven formatting commands. A click works on the selection and the focus stays in the editor.',
    {
      value: 'Today is the day.\n',
      attributes: [['toolbar', '']],
      actions: { 'Select a word': selectWord },
    },
  ],
  'MARK-A03-F02': [
    'Items and Order',
    'Give a list of command ids to choose the buttons and their order.',
    {
      value: 'Today is the day.\n',
      props: { toolbar: ['link', 'bold', 'undo'] },
      actions: {
        'Change the items': (e) => {
          e['toolbar'] = ['heading', 'quote', 'redo'];
        },
      },
      events: ['war-toolbarwarning'],
    },
  ],
  'MARK-A03-F03': [
    'Groups and Separators',
    'Named groups are drawn with a separator between them.',
    {
      value: 'Today is the day.\n',
      props: {
        toolbar: {
          groups: [
            { id: 'inline', label: 'Inline', items: ['bold', 'italic'] },
            { id: 'history', label: 'History', items: ['undo', 'redo'] },
          ],
        },
      },
    },
  ],
  'MARK-A03-F05': [
    'Disabled State',
    'A button that cannot run stays focusable and says so. Undo and redo follow the history.',
    {
      value: 'Today is the day.\n',
      attributes: [['toolbar', '']],
      actions: {
        'Read only on or off': (e) => {
          e['readOnly'] = !e['readOnly'];
        },
      },
    },
  ],
  'MARK-A03-F10': [
    'Overflow Menu',
    'Buttons that do not fit move into a More menu.',
    {
      value: 'Today is the day.\n',
      attributes: [['toolbar', '']],
      actions: {
        Narrow: (e) => {
          e.style.maxInlineSize = e.style.maxInlineSize ? '' : '14rem';
        },
      },
      events: ['war-overflowchange'],
    },
  ],
  'MARK-A03-F12': [
    'Toolbar Keyboard',
    'The toolbar is one tab stop: arrows, Home and End move in it, Alt+F10 goes to it and Escape returns to the text.',
    {
      value: 'Today is the day.\n',
      attributes: [['toolbar', '']],
      actions: {
        'Focus the toolbar': (e) => {
          void (
            e as unknown as { focusToolbar(): Promise<void> }
          ).focusToolbar();
        },
      },
    },
  ],
  'MARK-A03-F24': [
    'Translated Toolbar',
    'Button names follow the language of the editor.',
    {
      value: 'Today is the day.\n',
      attributes: [
        ['toolbar', ''],
        ['lang', 'es'],
      ],
    },
  ],
  'MARK-A03-F13': [
    'Command Registry',
    'Register a command and run it: it works on the selection and is listed with the built-in ones. A command that throws leaves the text as it was.',
    {
      value: 'Today is the day.\n',
      actions: {
        Register: (e) => {
          if (!commands(e).listCommands().some((c) => c.id === stamp.id))
            commands(e).registerCommand(stamp);
        },
        'Run it': (e) => {
          selectWord(e);
          void commands(e).execute(stamp.id);
        },
        'Run a failing one': (e) => {
          commands(e).registerCommand(
            {
              id: 'acme.broken',
              label: 'Broken',
              run: () => {
                throw new Error('No network');
              },
            },
            { override: true },
          );
          void commands(e).execute('acme.broken');
        },
        Unregister: (e) => commands(e).unregisterCommand(stamp.id),
      },
      events: EVENTS,
      state: (e) => `commands: ${commands(e).listCommands().length}`,
    },
  ],
  'MARK-A03-F15': [
    'Override and Extend Built-ins',
    'Wrap Bold to add something around it, or replace it; Reset brings the built-in back.',
    {
      value: 'Words to make bold.\n',
      actions: {
        Wrap: (e) =>
          commands(e).wrapCommand('bold', (context) => {
            context.callOriginal();
            e.dataset['wrapped'] = 'yes';
          }),
        Override: (e) =>
          commands(e).registerCommand(
            {
              id: 'bold',
              label: 'Shout',
              run: (context: CommandContext) => context.insert('WORDS'),
            },
            { override: true },
          ),
        Bold: (e) => {
          selectWord(e);
          void commands(e).execute('bold');
        },
        Reset: (e) => commands(e).resetCommand('bold'),
      },
      events: EVENTS,
    },
  ],
  'MARK-A03-F16': [
    'Programmatic Command API',
    'Run commands from your own buttons. Each answers with a result; while the editor is read-only the result says it is disabled.',
    {
      value: 'Words to format.\n',
      actions: {
        Bold: (e) => {
          selectWord(e);
          void commands(e).execute('bold');
        },
        Heading: (e) => void commands(e).execute('heading', { level: 3 }),
        Link: (e) => {
          selectWord(e);
          void commands(e).execute('link', { url: 'https://example.com' });
        },
        Undo: (e) => void commands(e).execute('undo'),
        'Read-only': (e) => {
          e.readOnly = !e.readOnly;
        },
      },
      events: EVENTS,
      state: (e) => `bold can run: ${commands(e).canExecute('bold')}`,
    },
  ],
};
