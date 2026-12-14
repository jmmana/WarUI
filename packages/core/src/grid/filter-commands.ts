/** Filter commands with shortcuts and a host that runs them for the active grid. */
export function createGridFilterCommands() {
  const commands = new Map<
    string,
    { shortcut?: string; run: (gridId: string) => void }
  >();
  let activeGridId: string | undefined;
  return {
    register(name: string, run: (gridId: string) => void, shortcut?: string) {
      commands.set(name, { shortcut, run });
    },
    setActiveGrid(id: string | undefined) {
      activeGridId = id;
    },
    execute(name: string): boolean {
      const c = commands.get(name);
      if (!c || !activeGridId) return false;
      c.run(activeGridId);
      return true;
    },
    handleShortcut(shortcut: string): boolean {
      const name = [...commands].find(([, c]) => c.shortcut === shortcut)?.[0];
      return name ? this.execute(name) : false;
    },
  };
}
