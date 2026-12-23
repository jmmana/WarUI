/** The commands of one editor: the built-ins, what replaces them and what wraps them. */
import { BUILT_IN_COMMANDS } from './md-command-builtins.js';
import type {
  WarMarkdownEditorCommand,
  WarMarkdownEditorCommandContext,
  WarMarkdownEditorCommandInfo,
  WarMarkdownEditorCommandWrapper,
} from './markdown-editor-command-types.js';

const builtIns = new Map(BUILT_IN_COMMANDS.map((c) => [c.id, c]));

/** One editor's command table. */
export class MdCommandRegistry {
  #custom = new Map<string, WarMarkdownEditorCommand>();
  #wrappers = new Map<string, WarMarkdownEditorCommandWrapper[]>();

  /** Adds a command, or replaces one when `override` is set. */
  register(
    command: WarMarkdownEditorCommand,
    options?: { override?: boolean },
  ): void {
    const id = command?.id;
    if (typeof id !== 'string' || !id)
      throw new Error('A command needs a string id.');
    if (typeof command.run !== 'function')
      throw new Error(`Command "${id}" needs a run function.`);
    if (!command.label?.trim())
      throw new Error(`Command "${id}" needs a label.`);
    if (!options?.override && (this.#custom.has(id) || builtIns.has(id)))
      throw new Error(
        `Command "${id}" already exists; pass { override: true } to replace it.`,
      );
    this.#custom.set(id, command);
  }

  /** Removes a custom command; a replaced built-in comes back. */
  unregister(id: string): boolean {
    this.#wrappers.delete(id);
    return this.#custom.delete(id);
  }

  /** Runs `wrapper` around a command; wrappers added first run first. */
  wrap(id: string, wrapper: WarMarkdownEditorCommandWrapper): void {
    if (!this.get(id)) throw new Error(`Command "${id}" does not exist.`);
    this.#wrappers.set(id, [...(this.#wrappers.get(id) ?? []), wrapper]);
  }

  /** Puts a built-in command back as it was. */
  reset(id: string): void {
    if (builtIns.has(id)) this.unregister(id);
    else this.#wrappers.delete(id);
  }

  get(id: string): WarMarkdownEditorCommandInfo | undefined {
    const command = this.#custom.get(id) ?? builtIns.get(id);
    if (!command) return undefined;
    return { ...command, source: builtIns.has(id) ? 'built-in' : 'custom' };
  }

  list(): WarMarkdownEditorCommandInfo[] {
    const ids = new Set([...builtIns.keys(), ...this.#custom.keys()]);
    return [...ids].map((id) => this.get(id)!);
  }

  /** Runs a command through its wrappers, down to what it replaced. */
  invoke(
    id: string,
    createContext: (
      args: unknown,
      callOriginal: (args?: unknown) => unknown,
    ) => WarMarkdownEditorCommandContext,
    args: unknown,
  ): unknown {
    const custom = this.#custom.get(id);
    const builtIn = builtIns.get(id);
    const runs = [
      ...(this.#wrappers.get(id) ?? []),
      custom && ((c: WarMarkdownEditorCommandContext) => custom.run(c)),
      builtIn && ((c: WarMarkdownEditorCommandContext) => builtIn.run(c)),
    ].filter((run): run is WarMarkdownEditorCommandWrapper => !!run);
    const call = (at: number, given: unknown): unknown =>
      runs[at]?.(
        createContext(given, (next = given) => call(at + 1, next)),
      );
    return call(0, args);
  }
}

/** Why the arguments do not fit a command's schema, or undefined when they do. */
export function getArgsProblem(
  schema: WarMarkdownEditorCommand['argsSchema'],
  args: unknown,
): string | undefined {
  if (!schema) return undefined;
  const given = (args ?? {}) as Record<string, unknown>;
  for (const [name, type] of Object.entries(schema)) {
    const value = given[name];
    if (value === undefined && type.endsWith('?')) continue;
    if (typeof value !== type.replace('?', ''))
      return `Argument "${name}" must be a ${type.replace('?', '')}.`;
  }
  return undefined;
}
