import type {
  WarPropertyHistoryAdapter,
  WarPropertyHistoryCommand,
} from '@warlockcode/warui/components/property-grid/war-property-grid';

/** One thing that was done, by a grid or by the app. */
export interface ExampleCommand {
  readonly label: string;
  readonly source?: object;
  apply(): unknown;
  revert(): unknown;
}

/** A small undo manager, as an app may already have one. */
export function createManager(onChange: (lines: string) => void) {
  const past: ExampleCommand[] = [];
  const future: ExampleCommand[] = [];
  const listeners = new Set<() => void>();
  const tell = () => {
    onChange(
      [
        ...past.map((command) => command.label),
        ...future.map((command) => `(undone) ${command.label}`).reverse(),
      ].join('\n'),
    );
    for (const listener of listeners) listener();
  };
  const find = (list: ExampleCommand[], source?: object) =>
    list.map((one) => !source || one.source === source).lastIndexOf(true);
  const move = (
    from: ExampleCommand[],
    to: ExampleCommand[],
    direction: 'apply' | 'revert',
    source?: object,
  ) => {
    const at = find(from, source);
    if (at < 0) return;
    const [command] = from.splice(at, 1);
    command![direction]();
    to.push(command!);
    tell();
  };
  const add = (command: ExampleCommand) => {
    past.push(command);
    future.length = 0;
    tell();
  };
  const adapter: WarPropertyHistoryAdapter = {
    record: (command: WarPropertyHistoryCommand) => add(command),
    undo: (source) => move(past, future, 'revert', source),
    redo: (source) => move(future, past, 'apply', source),
    canUndo: (source) => find(past, source) >= 0,
    canRedo: (source) => find(future, source) >= 0,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return { adapter, add };
}
