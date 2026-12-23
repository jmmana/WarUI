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
