/** Framework-free conversation model and stream reducer for WarChat. No DOM, no network. */

export type ChatRole = 'user' | 'assistant' | 'system';

export type ChatStatus =
  'pending' | 'streaming' | 'complete' | 'stopped' | 'error';


export type ChatPart =
  | { type: 'text'; text: string }
  | { type: 'reasoning'; text: string; done?: boolean }
  | {
      type: 'tool';
      id?: string;
      name: string;
      input?: unknown;
      output?: unknown;
      state:
        | 'pending'
        | 'running'
        | 'done'
        | 'error'
        | 'approval-requested'
        | 'denied';
      /** Set by the host after the reader decided. */
      approved?: boolean;
    }
  | { type: 'source'; url: string; title?: string }
  | { type: 'file'; name: string; url?: string; mime?: string }
  | { type: 'custom'; kind: string; id?: string; data?: unknown }
  | {
      type: 'step';
      id?: string;
      label: string;
      status: WarChatStepStatus;
      detail?: string;
      startedAt?: number;
      endedAt?: number;
      /** Sub-agent that ran the step (CHAT-A07-F09). */
      agent?: string;
      /** Child steps of a sub-agent; the status is derived from them when a child has none. */
      children?: ChatStepNode[];
    };


/** A nested step (CHAT-A07-F09); `status` is derived from the children when unset. */
export interface ChatStepNode {
  id?: string;
  label: string;
  status?: WarChatStepStatus;
  detail?: string;
  agent?: string;
  parentId?: string;
  startedAt?: number;
  endedAt?: number;
  children?: ChatStepNode[];
}


export type WarChatStepStatus = 'running' | 'done' | 'warning' | 'error';


export interface ChatMessage {
  id: string;
  role: ChatRole;
  parts: ChatPart[];
  status: ChatStatus;
  createdAt?: number;
  author?: { name?: string; avatar?: string };
  /** Human-readable reason shown when `status` is `error`. */
  error?: string;
  /** Machine-readable error code (from the `error` chunk). */
  errorCode?: string;
  /** When set, Retry is shown only if this is true (CHAT-A03-F06). Unset keeps the legacy always-retry behaviour. */
  recoverable?: boolean;
  /** Why generation ended (`stop`, `length`, `content-filter`, ...); `length` shows the cut-off note and the Continue action. */
  finishReason?: string;
  /** Suggested next questions, shown under the last finished answer. */
  followUps?: string[];
  meta?: Record<string, unknown>;
}


export type ChatChunk =
  | { type: 'text-delta'; text: string }
  /** Replaces the accumulated text (final answer after streamed deltas). */
  | { type: 'text'; text: string; replace?: boolean }
  /** Creates or replaces a `custom` part by `id`; rendered through `partRenderers[partType]`. */
  | { type: 'data'; partType: string; id: string; data?: unknown }
  | { type: 'reasoning-delta'; text: string }
  | { type: 'reasoning-end' }
  | { type: 'tool-call'; id?: string; name: string; input?: unknown }
  | {
      type: 'tool-result';
      id?: string;
      name?: string;
      output?: unknown;
      error?: boolean;
    }
  | { type: 'source'; url: string; title?: string }
  | { type: 'file'; name: string; url?: string; mime?: string }
  | {
      type: 'activity';
      label: string;
      /** With an id, later chunks update the same step. */
      id?: string;
      status?: WarChatStepStatus;
      detail?: string;
    }
  | {
      type: 'error';
      message: string;
      code?: string;
      recoverable?: boolean;
    }
  | { type: 'finish'; status?: 'complete' | 'stopped' };


export type StepPart = Extract<ChatPart, { type: 'step' }>;


export interface WarChatStepsSummary {
  total: number;
  running: number;
  done: number;
  warning: number;
  error: number;
  /** Milliseconds between the first start and the last end, or 0 while unknown. */
  durationMs: number;
}


export interface ChatSource {
  url: string;
  title: string;
  /** Number shown to the reader, in first-citation order. */
  number: number;
}


/** Public aliases with the `War` prefix so generated framework wrappers can import them. */
export type WarChatItem = ChatMessage;

export type WarChatChunkItem = ChatChunk;

export type WarChatSourceItem = ChatSource;
