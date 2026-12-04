import { GridConfigError } from './create-grid.js';

/** Minimal event target the shared listeners attach to (a window, a document or an element). */
export interface GridEventTarget {
  addEventListener(
    type: string,
    listener: (event: Event) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: (event: Event) => void,
    options?: boolean | EventListenerOptions,
  ): void;
}

export interface GridEnvironmentOptions {
  /** Force server mode. Defaults to detecting a missing `document`. */
  readonly server?: boolean;
  /** Called with development warnings such as duplicate accessible names. */
  readonly onWarning?: (message: string) => void;
}

export interface GridEnvironment {
  /** True when no DOM is available. Nothing in the core touches window or document then. */
  isServer(): boolean;
  /**
   * Reserves an instance id. A supplied id must be unused in this environment
   * (throws GridConfigError otherwise); without one a unique id is generated.
   */
  claimInstanceId(requested?: string): string;
  releaseInstanceId(id: string): void;
  getInstanceIds(): readonly string[];
  /**
   * Adds a listener on a shared target. One native listener per target and type
   * is installed and removed only when the last subscriber is released.
   */
  acquireListener<E = Event>(
    target: GridEventTarget,
    type: string,
    handler: (event: E) => void,
  ): () => void;
  /** Number of native listeners currently installed by this environment. */
  getNativeListenerCount(): number;
  /** Registers an accessible name; warns once per name when another instance shares it. */
  registerAccessibleName(
    instanceId: string,
    name: string,
    onWarning?: (message: string) => void,
  ): () => void;
}

interface SharedListener {
  readonly handlers: Set<(event: Event) => void>;
  readonly native: (event: Event) => void;
}

/**
 * Creates an isolated environment. Every grid uses one; instances in the same
 * environment never share mutable state beyond this explicit registry.
 */
export function createGridEnvironment(
  options: GridEnvironmentOptions = {},
): GridEnvironment {
  const ids = new Set<string>();
  const names = new Map<string, Set<string>>();
  const warned = new Set<string>();
  const shared = new Map<GridEventTarget, Map<string, SharedListener>>();
  let sequence = 0;
  const server =
    options.server ??
    (typeof document === 'undefined' || typeof window === 'undefined');
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));

  return {
    isServer: () => server,
    claimInstanceId(requested) {
      if (requested !== undefined) {
        if (typeof requested !== 'string' || !requested.trim())
          throw new GridConfigError(
            'instanceId',
            'expected a non-empty string',
          );
        if (ids.has(requested))
          throw new GridConfigError(
            'instanceId',
            `duplicate instance id "${requested}"`,
          );
        ids.add(requested);
        return requested;
      }
      let id: string;
      do id = `war-grid-${++sequence}`;
      while (ids.has(id));
      ids.add(id);
      return id;
    },
    releaseInstanceId(id) {
      ids.delete(id);
    },
    getInstanceIds: () => [...ids],
    acquireListener(target, type, handler) {
      let byType = shared.get(target);
      if (!byType)
        shared.set(target, (byType = new Map<string, SharedListener>()));
      let entry = byType.get(type);
      if (!entry) {
        const handlers = new Set<(event: Event) => void>();
        const native = (event: Event) => {
          for (const each of [...handlers]) each(event);
        };
        entry = { handlers, native };
        byType.set(type, entry);
        target.addEventListener(type, native);
      }
      const typed = handler as unknown as (event: Event) => void;
      entry.handlers.add(typed);
      const owner = entry;
      let released = false;
      return () => {
        if (released) return;
        released = true;
        owner.handlers.delete(typed);
        if (owner.handlers.size) return;
        target.removeEventListener(type, owner.native);
        byType.delete(type);
        if (!byType.size) shared.delete(target);
      };
    },
    getNativeListenerCount() {
      let count = 0;
      for (const byType of shared.values()) count += byType.size;
      return count;
    },
    registerAccessibleName(instanceId, name, onWarning) {
      const trimmed = name.trim();
      if (!trimmed) return () => undefined;
      let owners = names.get(trimmed);
      if (!owners) names.set(trimmed, (owners = new Set()));
      owners.add(instanceId);
      if (owners.size > 1 && !warned.has(trimmed)) {
        warned.add(trimmed);
        (onWarning ?? warn)(
          `WarGrid: ${owners.size} grids share the accessible name "${trimmed}". Give each grid a distinct name.`,
        );
      }
      return () => {
        owners.delete(instanceId);
        if (!owners.size) {
          names.delete(trimmed);
          warned.delete(trimmed);
        }
      };
    },
  };
}

let defaultEnvironment: GridEnvironment | undefined;

/** The environment used when `GridOptions.environment` is omitted. Holds only ids and ref counts. */
export function getDefaultGridEnvironment(): GridEnvironment {
  return (defaultEnvironment ??= createGridEnvironment());
}
