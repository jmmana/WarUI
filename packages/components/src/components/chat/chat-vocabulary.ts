import type { WarChatStepStatus, ChatStatus, ChatRole } from './chat-types.js';

export const stepStatuses: readonly WarChatStepStatus[] = [
  'running',
  'done',
  'warning',
  'error',
];


export const chatStatuses: readonly ChatStatus[] = [
  'pending',
  'streaming',
  'complete',
  'stopped',
  'error',
];

export const roles: readonly ChatRole[] = ['user', 'assistant', 'system'];

export const partTypes = [
  'text',
  'reasoning',
  'tool',
  'source',
  'file',
  'custom',
  'step',
];


/** Whether a status is final (no more deltas are accepted). */
export const isFinalStatus = (status: ChatStatus): boolean =>
  status === 'complete' || status === 'stopped' || status === 'error';
