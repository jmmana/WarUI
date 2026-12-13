export type CommandSurface =
  'rowColumn' | 'cell' | 'contextMenu' | 'chartTooltip';

export interface CommandContext<TRow = unknown> {
  readonly surface: CommandSurface;
  readonly row?: TRow;
  readonly rowId?: string;
  readonly columnId?: string;
  readonly value?: unknown;
}

export interface SurfaceCommand<TRow = unknown> {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly surfaces: readonly CommandSurface[];
  readonly when?: (context: CommandContext<TRow>) => boolean;
  readonly run: (context: CommandContext<TRow>) => void;
}

export interface CommandSchemaOptions<TRow> {
  readonly commands: readonly SurfaceCommand<TRow>[];
  /** Localized labels by command id. */
  readonly labels?: Readonly<Record<string, string>>;
  readonly onError?: (commandId: string, error: unknown) => void;
  readonly onCommandRun?: (event: {
    id: string;
    surface: CommandSurface;
    rowId?: string;
  }) => void;
  /** More commands than this in a cell move into an overflow menu. */
  readonly maxInline?: number;
}

export interface CommandItem {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
}

export interface CommandSurfaces<TRow> {
  /** Commands shown on a surface for a context. A predicate that throws hides the command. */
  forSurface(context: CommandContext<TRow>): {
    inline: readonly CommandItem[];
    overflow: readonly CommandItem[];
  };
  run(id: string, context: CommandContext<TRow>): boolean;
}

export function createCommandSurfaces<TRow>(
  options: CommandSchemaOptions<TRow>,
): CommandSurfaces<TRow> {
  const byId = new Map(options.commands.map((c) => [c.id, c]));
  const visible = (c: SurfaceCommand<TRow>, ctx: CommandContext<TRow>) => {
    if (!c.surfaces.includes(ctx.surface)) return false;
    // A tooltip without a row has nothing to act on.
    if (
      ctx.surface === 'chartTooltip' &&
      ctx.row === undefined &&
      ctx.rowId === undefined &&
      c.when === undefined
    )
      return false;
    try {
      return c.when ? c.when(ctx) : true;
    } catch (error) {
      options.onError?.(c.id, error);
      return false;
    }
  };
  const item = (c: SurfaceCommand<TRow>): CommandItem => ({
    id: c.id,
    label: options.labels?.[c.id] ?? c.label,
    icon: c.icon ?? '',
  });
  return {
    forSurface(ctx) {
      const items = options.commands.filter((c) => visible(c, ctx)).map(item);
      const max = ctx.surface === 'cell' ? (options.maxInline ?? 2) : Infinity;
      return { inline: items.slice(0, max), overflow: items.slice(max) };
    },
    run(id, ctx) {
      const c = byId.get(id);
      if (!c || !visible(c, ctx)) return false;
      try {
        c.run(ctx);
      } catch (error) {
        options.onError?.(id, error);
        return false;
      }
      options.onCommandRun?.({
        id,
        surface: ctx.surface,
        ...(ctx.rowId !== undefined ? { rowId: ctx.rowId } : {}),
      });
      return true;
    },
  };
}
