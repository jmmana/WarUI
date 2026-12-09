import { allScopes, type CommandKit, type Scope } from './command-kit.js';
export interface McpTransport {
  send(message: unknown): void;
  onMessage(handler: (message: unknown) => void): void;
}

/** Two connected in-memory endpoints for tests and demos. No network is involved. */
export function createInMemoryTransportPair(): {
  readonly client: McpTransport;
  readonly server: McpTransport;
} {
  let toServer: ((m: unknown) => void) | undefined;
  let toClient: ((m: unknown) => void) | undefined;
  return {
    client: {
      send: (m) => queueMicrotask(() => toServer?.(m)),
      onMessage: (h) => {
        toClient = h;
      },
    },
    server: {
      send: (m) => queueMicrotask(() => toClient?.(m)),
      onMessage: (h) => {
        toServer = h;
      },
    },
  };
}

export interface McpOptions {
  /** Messages are only handled when a transport is given. There is never an implicit network listener. */
  readonly transport?: McpTransport;
  /** Identity of the peer on `transport`. Messages cannot choose it. Default: `default`. */
  readonly transportClientId?: string;
  readonly exposeResources?: boolean;
  readonly requireClientConsent?: boolean;
  /** Milliseconds a consent lasts. Default: until revoked. */
  readonly consentTtl?: number;
  readonly now?: () => number;
  /** Resolve the scopes the user grants, or false to refuse. */
  readonly onMcpConsentRequested?: (request: {
    readonly clientId: string;
    readonly requestedScopes: readonly Scope[];
  }) => Promise<readonly Scope[] | false> | readonly Scope[] | false;
  readonly onMcpToolCall?: (info: {
    readonly clientId: string;
    readonly tool: string;
    readonly ok: boolean;
  }) => void;
}

interface ClientState {
  scopes: Scope[];
  grantedAt: number;
}

export function createMcpAdapter<TRow extends object>(
  kit: CommandKit<TRow>,
  options: McpOptions = {},
) {
  const requireConsent = options.requireClientConsent !== false;
  const now = options.now ?? Date.now;
  const clients = new Map<string, ClientState>();
  const scopeOfTool = (name: string): Scope | undefined =>
    kit.commands.list({ origin: 'ai' }).find((c) => c.name === name)?.scope;
  /** Never broader than the grid's global AI scopes. */
  const effective = (clientId: string): readonly Scope[] => {
    const c = clients.get(clientId);
    if (!c) return requireConsent ? [] : kit.ai.getScopes();
    if (
      options.consentTtl !== undefined &&
      now() - c.grantedAt > options.consentTtl
    ) {
      clients.delete(clientId);
      return requireConsent ? [] : kit.ai.getScopes();
    }
    const global = new Set(kit.ai.getScopes());
    return c.scopes.filter((s) => global.has(s));
  };
  const toolsFor = (clientId: string) => {
    const allowed = new Set(effective(clientId));
    const defs = kit.commands.exportToolDefinitions('mcp', {
      origin: 'ai',
    }) as { name: string }[];
    return defs.filter((d) => {
      const s = scopeOfTool(d.name);
      return s !== undefined && allowed.has(s);
    });
  };

  const api = {
    /** The tool list is generated from the live catalogue; a client sees nothing before consent. */
    listTools: (clientId = 'default') => toolsFor(clientId),
    async callTool(
      name: string,
      args: Record<string, unknown>,
      clientId = 'default',
    ) {
      const scope = scopeOfTool(name);
      if (!scope || !effective(clientId).includes(scope)) {
        options.onMcpToolCall?.({ clientId, tool: name, ok: false });
        return {
          ok: false as const,
          code: 'PERMISSION',
          message: `client "${clientId}" may not call "${name}"`,
        };
      }
      const result = await kit.commands.execute(
        // `op` last: arguments can never swap in another operation than the one whose scope was checked.
        { ...args, op: name },
        { origin: 'ai' },
      );
      options.onMcpToolCall?.({ clientId, tool: name, ok: result.ok });
      return result;
    },
    listResources: (clientId = 'default') =>
      options.exposeResources && effective(clientId).length > 0
        ? [
            { uri: 'grid://columns', name: 'Shared columns' },
            { uri: 'grid://rows', name: 'Shared rows (boundary applied)' },
          ]
        : [],
    readResource(uri: string, clientId = 'default') {
      if (!options.exposeResources || effective(clientId).length === 0)
        return { ok: false as const, code: 'PERMISSION' };
      const ctx = kit.ai.buildContext('resource');
      if (uri === 'grid://columns')
        return { ok: true as const, contents: ctx.columns };
      if (uri === 'grid://rows')
        return { ok: true as const, contents: ctx.rows };
      return { ok: false as const, code: 'NOT_FOUND' };
    },
    async requestConsent(
      clientId: string,
      requestedScopes: readonly Scope[],
    ): Promise<boolean> {
      const granted = await (options.onMcpConsentRequested?.({
        clientId,
        requestedScopes,
      }) ?? false);
      if (granted === false) return false;
      clients.set(clientId, { scopes: [...granted], grantedAt: now() });
      return true;
    },
    listClients: () =>
      [...clients.entries()].map(([id, c]) => ({
        clientId: id,
        scopes: effective(id),
        grantedAt: c.grantedAt,
      })),
    setClientScopes(clientId: string, scopes: readonly Scope[]) {
      const c = clients.get(clientId);
      const global = new Set(kit.ai.getScopes());
      const clamped = scopes.filter((s) => global.has(s));
      if (c) c.scopes = clamped;
      else clients.set(clientId, { scopes: clamped, grantedAt: now() });
      return clamped;
    },
    revokeClient: (clientId: string) => clients.delete(clientId),
    /** Consent lives in memory; the host persists it explicitly, if at all. */
    exportConsent: () => JSON.stringify([...clients.entries()]),
    importConsent(text: string) {
      const parsed: unknown = JSON.parse(text);
      if (!Array.isArray(parsed))
        throw new TypeError('consent must be an array');
      const known = new Set<string>(allScopes);
      for (const entry of parsed as unknown[]) {
        const [id, state] = Array.isArray(entry) ? (entry as unknown[]) : [];
        const s = state as Partial<ClientState> | undefined;
        if (typeof id !== 'string' || !s || !Array.isArray(s.scopes)) continue;
        clients.set(id, {
          scopes: s.scopes.filter((x) => known.has(x)),
          grantedAt: typeof s.grantedAt === 'number' ? s.grantedAt : now(),
        });
      }
    },
  };

  options.transport?.onMessage((raw) => {
    const m = raw as {
      id?: number;
      method?: string;
      params?: {
        name?: string;
        arguments?: Record<string, unknown>;
        uri?: string;
        scopes?: Scope[];
      };
    };
    // The host names the peer of a transport; a message cannot claim another client's consent.
    const clientId = options.transportClientId ?? 'default';
    const reply = (result: unknown) =>
      options.transport?.send({ id: m.id, result });
    void (async () => {
      if (m.method === 'consent/request')
        reply({
          granted: await api.requestConsent(clientId, m.params?.scopes ?? []),
        });
      else if (m.method === 'tools/list')
        reply({ tools: api.listTools(clientId) });
      else if (m.method === 'tools/call')
        reply(
          await api.callTool(
            m.params?.name ?? '',
            m.params?.arguments ?? {},
            clientId,
          ),
        );
      else if (m.method === 'resources/list')
        reply({ resources: api.listResources(clientId) });
      else if (m.method === 'resources/read')
        reply(api.readResource(m.params?.uri ?? '', clientId));
      else
        options.transport?.send({
          id: m.id,
          error: { code: -32601, message: 'method not found' },
        });
    })();
  });
  return api;
}
export type McpAdapter = ReturnType<typeof createMcpAdapter>;
